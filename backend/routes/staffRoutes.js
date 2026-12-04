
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
                SELECT
                    s.staff_id,
                    s.user_id,
                    u.user_name,
                    u.user_email,
                    s.job_role,
                    s.phone,
                    s.is_active
                FROM staff s
                JOIN users u ON s.user_id = u.user_id
                JOIN roles r ON u.role_id = r.role_id
                WHERE s.is_active = TRUE
                  AND u.is_active = TRUE
                  AND r.role_name = 'Staff'
                ORDER BY u.user_name
            `);

            return res.status(200).json(result.rows);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve staff members."
            });
        }
    }
);

export default router;
