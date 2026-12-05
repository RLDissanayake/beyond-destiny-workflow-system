import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import { getTaskStage } from "../services/workflowService.js";

const router = express.Router();

router.use(authenticateToken, authorizeRoles("Manager"));

function fail(status, message) {
    const error = new Error(message);
    error.httpStatus = status;
    throw error;
}

function handleError(res, error) {
    if (error.code === "23505") {
        return res.status(409).json({
            message: "A task type with this title already exists."
        });
    }

    if (error.code === "22001") {
        return res.status(400).json({
            message: "The task title is too long."
        });
    }

    if (error.httpStatus) {
        return res.status(error.httpStatus).json({
            message: error.message
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Failed to process task type."
    });
}

function validateId(value) {
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        fail(400, "Invalid task type ID.");
    }

    return id;
}

function validateData(data) {
    const title =
        typeof data?.title === "string"
            ? data.title.trim()
            : "";

    const description =
        typeof data?.description === "string"
            ? data.description.trim()
            : "";

    if (!title) {
        fail(400, "Task title is required.");
    }

    return { title, description };
}

async function transaction(callback) {
    const db = await pool.connect();

    try {
        await db.query("BEGIN");

        const result = await callback(db);

        await db.query("COMMIT");

        return result;

    } catch (error) {
        await db.query("ROLLBACK");
        throw error;

    } finally {
        db.release();
    }
}

async function findTaskType(db, id) {
    const result = await db.query(
        `SELECT *
         FROM task_types
         WHERE task_type_id = $1
         FOR UPDATE`,
        [id]
    );

    if (!result.rows.length) {
        fail(404, "Task type not found.");
    }

    return result.rows[0];
}

router.get("/", async (req, res) => {
    try {
        const includeInactive =
            req.query.includeInactive === "true";

        const result = await pool.query(
            `SELECT
                task_type_id,
                type_name,
                description,
                is_active
             FROM task_types
             WHERE ($1::boolean OR is_active = TRUE)
             ORDER BY task_type_id`,
            [includeInactive]
        );

        return res.status(200).json(result.rows);

    } catch (error) {
        return handleError(res, error);
    }
});

router.post("/", async (req, res) => {
    try {
        const { title, description } = validateData(req.body);

        const result = await pool.query(
            `INSERT INTO task_types (
                type_name,
                description,
                is_active
             )
             VALUES ($1, $2, TRUE)
             RETURNING *`,
            [title, description]
        );

        return res.status(201).json(result.rows[0]);

    } catch (error) {
        return handleError(res, error);
    }
});

router.put("/:id", async (req, res) => {
    try {
        const id = validateId(req.params.id);

        const { title, description } = validateData(req.body);

        const updated = await transaction(async db => {
            const existing = await findTaskType(db, id);

            if (
                title !== existing.type_name &&
                (
                    getTaskStage(existing.type_name) ||
                    getTaskStage(title)
                )
            ) {
                fail(
                    409,
                    "Core workflow task types cannot be renamed."
                );
            }

            const result = await db.query(
                `UPDATE task_types
                 SET type_name = $1,
                     description = $2
                 WHERE task_type_id = $3
                 RETURNING *`,
                [title, description, id]
            );

            return result.rows[0];
        });

        return res.status(200).json(updated);

    } catch (error) {
        return handleError(res, error);
    }
});

router.patch("/:id/active", async (req, res) => {
    try {
        const id = validateId(req.params.id);
        const { isActive } = req.body || {};

        if (typeof isActive !== "boolean") {
            fail(400, "Invalid active status.");
        }

        const updated = await transaction(async db => {
            const existing = await findTaskType(db, id);

            if (!isActive && getTaskStage(existing.type_name)) {
                fail(
                    409,
                    "Core workflow task types cannot be deactivated."
                );
            }

            const result = await db.query(
                `UPDATE task_types
                 SET is_active = $1
                 WHERE task_type_id = $2
                 RETURNING *`,
                [isActive, id]
            );

            return result.rows[0];
        });

        return res.status(200).json(updated);

    } catch (error) {
        return handleError(res, error);
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const id = validateId(req.params.id);

        await transaction(async db => {
            const existing = await findTaskType(db, id);

            if (getTaskStage(existing.type_name)) {
                fail(
                    409,
                    "Core workflow task types cannot be deleted."
                );
            }

            const used = await db.query(
                `SELECT task_id
                 FROM tasks
                 WHERE task_type_id = $1
                 LIMIT 1`,
                [id]
            );

            if (used.rows.length) {
                fail(
                    409,
                    "This task type is used by existing tasks. Deactivate it instead."
                );
            }

            await db.query(
                `DELETE FROM task_types
                 WHERE task_type_id = $1`,
                [id]
            );
        });

        return res.status(200).json({
            success: true,
            message: "Task type deleted successfully."
        });

    } catch (error) {
        return handleError(res, error);
    }
});

export default router;