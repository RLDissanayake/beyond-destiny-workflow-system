
import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import {
    assertCorePrerequisites,
    assertTaskCanBeAdded,
    syncProjectStage
} from "../services/workflowService.js";

const router = express.Router();

const managerOnly = [
    authenticateToken,
    authorizeRoles("Manager")
];

const staffOnly = [
    authenticateToken,
    authorizeRoles("Staff")
];

const priorities = [
    "Low",
    "Medium",
    "High",
    "Urgent"
];

function validId(value) {
    const id = Number(value);
    return Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647;
}

function fail(status, message) {
    const error = new Error(message);
    error.httpStatus = status;
    throw error;
}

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

        return res.status(200).json(result.rows);

    } catch (error) {
        return handleError(res, error);
    }
});

router.post("/", ...managerOnly, async (req, res) => {

    const {
        project_id,
        task_type_id,
        staff_id,
        title,
        description,
        deadline,
        priority = "Medium"
    } = req.body;

    if (
        !validId(project_id) ||
        !validId(task_type_id) ||
        !validId(staff_id)
    ) {
        return res.status(400).json({
            message: "Select a valid project, task type and staff member."
        });
    }

    if (!priorities.includes(priority)) {
        return res.status(400).json({
            message: "Invalid priority."
        });
    }

    if (!deadline || typeof deadline !== "string") {
        return res.status(400).json({
            message: "Task deadline is required."
        });
    }

    if (!validId(req.user?.user_id)) {
        return res.status(401).json({
            message: "Invalid user session."
        });
    }


    const taskDeadline =
        /^\d{4}-\d{2}-\d{2}$/.test(deadline)
            ? `${deadline}T23:59:59+05:30`
            : deadline;

    try {

        const result = await transaction(async (db) => {

            // Verify project

            const projectResult = await db.query(
                `SELECT project_id, current_stage
                 FROM projects
                 WHERE project_id = $1
                 FOR UPDATE`,
                [project_id]
            );

            if (!projectResult.rows.length) {
                fail(404, "Project not found.");
            }

            if (
                projectResult.rows[0].current_stage
                    === "Done & Dusted"
            ) {
                fail(409, "This project is already completed.");
            }

            // Verify task type

            const typeResult = await db.query(
                `SELECT *
                 FROM task_types
                 WHERE task_type_id = $1`,
                [task_type_id]
            );

            if (!typeResult.rows.length) {
                fail(404, "Task type not found.");
            }
            assertTaskCanBeAdded(
                projectResult.rows[0].current_stage,
                typeResult.rows[0].type_name
            );


            const staffResult = await db.query(
                `SELECT s.staff_id
                 FROM staff s
                 JOIN users u ON s.user_id = u.user_id
                 JOIN roles r ON u.role_id = r.role_id
                 WHERE s.staff_id = $1
                   AND s.is_active = TRUE
                   AND u.is_active = TRUE
                   AND r.role_name = 'Staff'`,
                [staff_id]
            );

            if (!staffResult.rows.length) {
                fail(404, "Active staff member not found.");
            }



            const taskResult = await db.query(
                `INSERT INTO tasks (
                    project_id,
                    task_type_id,
                    title,
                    description,
                    priority,
                    is_urgent,
                    status,
                    deadline
                 )
                 VALUES (
                    $1, $2, $3, $4, $5,
                    $6, 'Not Started', $7
                 )
                 RETURNING *`,
                [
                    project_id,
                    task_type_id,
                    title?.trim() ||
                        typeResult.rows[0].type_name,
                    description || null,
                    priority,
                    priority === "Urgent",
                    taskDeadline
                ]
            );

            const task = taskResult.rows[0];

            const assignmentResult = await db.query(
                `INSERT INTO task_assignments (
                    task_id,
                    staff_id,
                    assignment_status
                 )
                 VALUES ($1, $2, 'Assigned')
                 RETURNING *`,
                [task.task_id, staff_id]
            );


            await db.query(
                `INSERT INTO task_status_history (
                    task_id,
                    previous_status,
                    new_status,
                    changed_by_user_id,
                    note
                 )
                 VALUES ($1, NULL, 'Not Started', $2, $3)`,
                [
                    task.task_id,
                    req.user.user_id,
                    "Task created and assigned by Manager."
                ]
            );

            return {
                task,
                assignment: assignmentResult.rows[0]
            };
        });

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

        return res.status(200).json(result.rows);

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
