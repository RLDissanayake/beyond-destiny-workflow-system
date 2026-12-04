
import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),

    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT task_type_id, type_name
                FROM task_types
                ORDER BY task_type_id
            `);

            return res.status(200).json(result.rows);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve task types."
            });
        }
    }
);

export default router;
