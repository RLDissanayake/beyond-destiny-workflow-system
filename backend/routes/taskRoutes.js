import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import {
    assertCorePrerequisites,
    syncProjectStage,
    getTaskBlockingInfo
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
