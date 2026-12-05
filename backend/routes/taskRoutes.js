import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import {
    assertCorePrerequisites,
    syncProjectStage,
    getTaskBlockingInfo,
    getTaskStage,
    getCoreStages
} from "../services/workflowService.js";

import { createAssignedTask, validId, fail } from "../services/taskAssignmentService.js";

const router = express.Router();

const managerOnly = [
    authenticateToken,
    authorizeRoles("Manager")
];

const staffOnly = [
    authenticateToken,
    authorizeRoles("Staff")
];

function handleError(res, error) {
    if (error.httpStatus) {
        return res.status(error.httpStatus).json({
            message: error.message
        });
    }

    console.error(error);

    if (["22007", "22008", "22P02", "22001"].includes(error.code)) {
        return res.status(400).json({
            message: "Invalid task information."
        });
    }

    if (error.code === "23503") {
        return res.status(409).json({
            message: "A related record no longer exists."
        });
    }

    return res.status(500).json({
        message: "Task operation failed."
    });
}

async function transaction(callback) {
    const db = await pool.connect();

    try {
        await db.query("BEGIN");

        const result = await callback(db);

        await db.query("COMMIT");

        return result;

    } catch (error) {
        try {
            await db.query("ROLLBACK");
        } catch (rollbackError) {
            console.error(rollbackError);
        }

        throw error;

    } finally {
        db.release();
    }
}

const taskQuery = `
    SELECT
        t.*,
        tt.type_name AS task_type,
        p.project_code,
        p.project_name,
        p.client_id,
        (
        SELECT MAX(h.change_date)
        FROM task_status_history h
        WHERE h.task_id = t.task_id
        AND h.new_status = 'Completed'
        ) AS completed_at,

        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'assignment_id', a.assignment_id,
                        'staff_id', s.staff_id,
                        'user_id', u.user_id,
                        'staff_name', u.user_name,
                        'job_role', s.job_role,
                        'assignment_status', a.assignment_status
                    )
                )
                FROM task_assignments a
                JOIN staff s ON a.staff_id = s.staff_id
                JOIN users u ON s.user_id = u.user_id
                WHERE a.task_id = t.task_id
                  AND a.end_date IS NULL
            ),
            '[]'::json
        ) AS assigned_staff

    FROM tasks t

    JOIN projects p
        ON t.project_id = p.project_id

    LEFT JOIN task_types tt
        ON t.task_type_id = tt.task_type_id
`;



router.get("/", ...managerOnly, async (req, res) => {

    try {

        const result = await pool.query(`
            ${taskQuery}
            ORDER BY t.created_at DESC,
                     t.task_id DESC
        `);

        const tasks = await getTaskBlockingInfo(
            pool,
            result.rows
        );

        return res.status(200).json(tasks);

    } catch (error) {
        return handleError(res, error);
    }
});

router.post("/", ...managerOnly, async (req, res) => {
    try {
        const data = req.body || {};
        const result = await transaction(db =>
            createAssignedTask(db, data.project_id, data, req.user?.user_id)
        );
        return res.status(201).json({
            message: "Task assigned successfully.",
            ...result
        });
    } catch (error) {
        return handleError(res, error);
    }
});

router.get("/my", ...staffOnly, async (req, res) => {

    try {

        const result = await pool.query(
            `${taskQuery}

             WHERE EXISTS (
                 SELECT 1
                 FROM task_assignments a
                 JOIN staff s ON a.staff_id = s.staff_id
                 JOIN users u ON s.user_id = u.user_id
                 WHERE a.task_id = t.task_id
                   AND s.user_id = $1
                   AND a.end_date IS NULL
                   AND s.is_active = TRUE
                   AND u.is_active = TRUE
             )

             ORDER BY t.deadline ASC NULLS LAST`,

            [req.user.user_id]
        );

        const tasks = await getTaskBlockingInfo(
            pool,
            result.rows
        );

        return res.status(200).json(tasks);

    } catch (error) {
        return handleError(res, error);
    }
});
router.get("/:id/details", authenticateToken, async (req, res) => {
    const taskId = Number(req.params.id);
    const userId = req.user?.user_id;
    const role = String(req.user?.role || "").toLowerCase();

    if (!validId(taskId)) {
        return res.status(400).json({
            message: "Invalid task ID."
        });
    }

    if (!validId(userId)) {
        return res.status(401).json({
            message: "Invalid user session."
        });
    }

    if (!["manager", "staff"].includes(role)) {
        return res.status(403).json({
            message: "Access denied."
        });
    }

    try {
        const result = await pool.query(
            `${taskQuery}
             WHERE t.task_id = $1
             AND (
                 $2::boolean = TRUE
                 OR EXISTS (
                     SELECT 1
                     FROM task_assignments a
                     JOIN staff s ON a.staff_id = s.staff_id
                     JOIN users u ON s.user_id = u.user_id
                     WHERE a.task_id = t.task_id
                       AND s.user_id = $3
                       AND a.end_date IS NULL
                       AND s.is_active = TRUE
                       AND u.is_active = TRUE
                 )
             )`,
            [taskId, role === "manager", userId]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const [task] = await getTaskBlockingInfo(
            pool,
            result.rows
        );

        const projectResult = await pool.query(
            `SELECT
                p.event_date::text AS event_date,
                CONCAT_WS(
                    ' & ',
                    c.groom_full_name,
                    c.bride_full_name
                ) AS couple_name,
                COALESCE(
                    pk.name,
                    c.selected_package
                ) AS package_name,
                pk.description AS package_description,
                pk.items AS package_items,
                pk.inclusions AS package_inclusions
             FROM projects p
             JOIN clients c ON p.client_id = c.client_id
             LEFT JOIN packages pk
                ON c.package_id = pk.package_id
             WHERE p.project_id = $1`,
            [task.project_id]
        );

        const project = projectResult.rows[0] || {};

        const stages = await getCoreStages(
            pool,
            task.project_id
        );

        const projectTasksResult = await pool.query(
            `${taskQuery}
             WHERE t.project_id = $1
             ORDER BY t.task_id ASC`,
            [task.project_id]
        );

        const stageOrder = [
            "Filtering",
            "Selecting",
            "Editing",
            "Retouching"
        ];

        const stageRank = type => {
            const index = stageOrder.indexOf(
                getTaskStage(type)
            );

            return index === -1
                ? stageOrder.length
                : index;
        };

        const projectTasks = projectTasksResult.rows.sort(
            (a, b) =>
                stageRank(a.task_type) -
                stageRank(b.task_type) ||
                Number(a.task_id) - Number(b.task_id)
        );

        const currentStage = getTaskStage(task.task_type);

        const currentIndex = stageOrder.indexOf(
            currentStage
        );

        const previousStages = stages.slice(
            0,
            Math.max(0, currentIndex)
        );

        const previousStage = task.is_blocked
            ? previousStages.find(
                stage => stage.status !== "Completed"
            )
            : previousStages[previousStages.length - 1];

        let previousTask = null;

        if (previousStage) {
            const dependencyTasks = projectTasks.filter(
                item =>
                    getTaskStage(item.task_type) ===
                    previousStage.stage
            );

            const assignedNames = [
                ...new Set(
                    dependencyTasks.flatMap(item =>
                        (item.assigned_staff || [])
                            .map(staff => staff.staff_name)
                            .filter(Boolean)
                    )
                )
            ];

            previousTask = {
                title: previousStage.stage,
                task_type: previousStage.stage,
                status: previousStage.status,
                assignee_name:
                    assignedNames.join(", ") || "Not assigned"
            };
        }

        const completedStages = stages.filter(
            stage => stage.status === "Completed"
        ).length;

        return res.status(200).json({
            task: {
                ...task,
                ...project
            },
            previous_task: previousTask,
            workflow: stages,
            progress: Math.round(
                completedStages / stages.length * 100
            ),
            task_position: projectTasks.findIndex(
                item =>
                    Number(item.task_id) === taskId
            ) + 1,
            total_tasks: projectTasks.length,
            can_update:
                role === "staff" &&
                !task.is_blocked &&
                ["Not Started", "In Progress"].includes(
                    task.status
                )
        });

    } catch (error) {
        return handleError(res, error);
    }
});


router.patch("/:id", ...staffOnly, async (req, res) => {

    const taskId = Number(req.params.id);

    const statusMap = new Map([
        ["not-started", "Not Started"],
        ["not started", "Not Started"],
        ["in-progress", "In Progress"],
        ["in progress", "In Progress"],
        ["completed", "Completed"]
    ]);

    const newStatus = statusMap.get(
        String(req.body?.status || "")
            .trim()
            .toLowerCase()
    );

    if (!validId(taskId) || !newStatus) {
        return res.status(400).json({
            message: "Invalid task ID or status."
        });
    }

    if (!validId(req.user?.user_id)) {
        return res.status(401).json({
            message: "Invalid user session."
        });
    }

    try {

        const task = await transaction(async (db) => {

            // Lock the project first

            const projectLock = await db.query(
                `SELECT p.project_id, p.current_stage
                 FROM projects p
                 JOIN tasks t
                    ON t.project_id = p.project_id
                 WHERE t.task_id = $1

                 AND EXISTS (
                     SELECT 1
                     FROM task_assignments a
                     JOIN staff s
                        ON a.staff_id = s.staff_id
                     JOIN users u
                        ON s.user_id = u.user_id
                     WHERE a.task_id = t.task_id
                       AND s.user_id = $2
                       AND a.end_date IS NULL
                       AND s.is_active = TRUE
                       AND u.is_active = TRUE
                 )

                 FOR UPDATE OF p`,

                [taskId, req.user.user_id]
            );

            if (!projectLock.rows.length) {
                fail(404, "Assigned task not found.");
            }

            if (
                projectLock.rows[0].current_stage ===
                "Done & Dusted"
            ) {
                fail(409, "This project is already completed.");
            }


            const result = await db.query(
                `SELECT t.*
                 FROM tasks t
                 WHERE t.task_id = $1

                 AND EXISTS (
                     SELECT 1
                     FROM task_assignments a
                     JOIN staff s
                        ON a.staff_id = s.staff_id
                     JOIN users u
                        ON s.user_id = u.user_id
                     WHERE a.task_id = t.task_id
                       AND s.user_id = $2
                       AND a.end_date IS NULL
                       AND s.is_active = TRUE
                       AND u.is_active = TRUE
                 )

                 FOR UPDATE OF t`,

                [taskId, req.user.user_id]
            );

            if (!result.rows.length) {
                fail(404, "Assigned task not found.");
            }

            const currentTask = result.rows[0];


            if (currentTask.status === newStatus) {
                return {
                    ...currentTask,
                    current_stage:
                        projectLock.rows[0].current_stage
                };
            }


            const allowedMoves = {
                "Not Started": "In Progress",
                "In Progress": "Completed"
            };

            if (
                allowedMoves[currentTask.status] !== newStatus
            ) {
                fail(
                    409,
                    "This task status change is not allowed."
                );
            }


            const taskTypeResult = await db.query(
                `SELECT type_name
                 FROM task_types
                 WHERE task_type_id = $1`,
                [currentTask.task_type_id]
            );



            await assertCorePrerequisites(
                db,
                currentTask.project_id,
                taskTypeResult.rows[0]?.type_name
            );


            const updated = await db.query(
                `UPDATE tasks
                 SET status = $1
                 WHERE task_id = $2
                 RETURNING *`,

                [newStatus, taskId]
            );


            await db.query(
                `INSERT INTO task_status_history (
                    task_id,
                    previous_status,
                    new_status,
                    changed_by_user_id,
                    note
                 )
                 VALUES ($1, $2, $3, $4, $5)`,

                [
                    taskId,
                    currentTask.status,
                    newStatus,
                    req.user.user_id,
                    "Task status updated by Staff."
                ]
            );


            const currentStage = await syncProjectStage(
                db,
                currentTask.project_id
            );

            return {
                ...updated.rows[0],
                current_stage: currentStage
            };
        });

        return res.status(200).json(task);

    } catch (error) {

        return handleError(res, error);
    }
});

export default router;
