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

            const result = await pool.query(
                `SELECT p.*, c.name AS category_name, c.is_active AS category_active
                 FROM packages p
                 JOIN package_categories c
                 ON p.category_id = c.category_id
                 ORDER BY p.display_order ASC, p.package_id ASC`
            );

            return res.status(200).json(result.rows);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve packages"
            });

        }
    }
);

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const packageId = Number(req.params.id);

        if (
            !Number.isInteger(packageId) ||
            packageId <= 0 ||
            packageId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid package ID"
            });
        }

        try {

            const result = await pool.query(
                `SELECT p.*, c.name AS category_name, c.is_active AS category_active
                 FROM packages p
                 JOIN package_categories c
                 ON p.category_id = c.category_id
                 WHERE p.package_id = $1`,
                [packageId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Package not found"
                });
            }

            return res.status(200).json(result.rows[0]);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve package"
            });

        }
    }
);

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const {
            category_id,
            name,
            event_type,
            base_price,
            description,
            inclusions,
            items,
            variants,
            is_recommended = false,
            display_order = 1,
            is_active = true
        } = req.body;

        if ((items !== undefined && !Array.isArray(items)) || (variants !== undefined && !Array.isArray(variants))) {
            return res.status(400).json({ message: "Items and variants must be arrays." });
        }
        if (
            !Number.isInteger(category_id) ||
            category_id <= 0 ||
            category_id > 2147483647 ||
            typeof name !== "string" ||
            !name.trim() ||
            typeof event_type !== "string" ||
            !event_type.trim() ||
            typeof base_price !== "number" ||
            !Number.isFinite(base_price) ||
            base_price < 0 ||
            base_price > 9999999999.99 ||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_recommended !== "boolean" ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid package details"
            });
        }

        try {

            const result = await pool.query(
                `INSERT INTO packages (
                    category_id,
                    name,
                    event_type,
                    base_price,
                    description,
                    inclusions,
            items,
            variants,
                    is_recommended,
                    display_order,
                    is_active
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10, $11)
                RETURNING *`,
                [
                    category_id,
                    name.trim(),
                    event_type.trim(),
                    base_price,
                    description || null,
                    inclusions || null,
                    JSON.stringify(items ?? []),
                    JSON.stringify(variants ?? []),
                    is_recommended,
                    display_order,
                    is_active
                ]
            );

            return res.status(201).json({
                message: "Package created successfully",
                package: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            if (error.code === "23503") {
                return res.status(400).json({
                    message: "Selected category does not exist"
                });
            }

            return res.status(500).json({
                message: "Failed to create package"
            });

        }
    }
);

router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const packageId = Number(req.params.id);

        if (
            !Number.isInteger(packageId) ||
            packageId <= 0 ||
            packageId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid package ID"
            });
        }

        const {
            category_id,
            name,
            event_type,
            base_price,
            description,
            inclusions,
            items,
            variants,
            is_recommended,
            display_order,
            is_active
        } = req.body;

        if ((items !== undefined && !Array.isArray(items)) || (variants !== undefined && !Array.isArray(variants))) {
            return res.status(400).json({ message: "Items and variants must be arrays." });
        }
        if (
            !Number.isInteger(category_id) ||
            category_id <= 0 ||
            category_id > 2147483647 ||
            typeof name !== "string" ||
            !name.trim() ||
            typeof event_type !== "string" ||
            !event_type.trim() ||
            typeof base_price !== "number" ||
            !Number.isFinite(base_price) ||
            base_price < 0 ||
            base_price > 9999999999.99 ||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_recommended !== "boolean" ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid package details"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE packages
                 SET
                    category_id = $1,
                    name = $2,
                    event_type = $3,
                    base_price = $4,
                    description = $5,
                    inclusions = COALESCE($6, inclusions),
                    items = COALESCE($7::jsonb, items),
                    variants = COALESCE($8::jsonb, variants),
                    is_recommended = $9,
                    display_order = $10,
                    is_active = $11
                 WHERE package_id = $12
                 RETURNING *`,
                [
                    category_id,
                    name.trim(),
                    event_type.trim(),
                    base_price,
                    description || null,
                    inclusions ?? null,
                    items === undefined ? null : JSON.stringify(items),
                    variants === undefined ? null : JSON.stringify(variants),
                    is_recommended,
                    display_order,
                    is_active,
                    packageId
                ]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Package not found"
                });
            }

            return res.status(200).json({
                message: "Package updated successfully",
                package: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            if (error.code === "23503") {
                return res.status(400).json({
                    message: "Selected category does not exist"
                });
            }

            return res.status(500).json({
                message: "Failed to update package"
            });

        }
    }
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const packageId = Number(req.params.id);

        if (
            !Number.isInteger(packageId) ||
            packageId <= 0 ||
            packageId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid package ID"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE packages
                 SET is_active = FALSE
                 WHERE package_id = $1
                 RETURNING *`,
                [packageId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Package not found"
                });
            }

            return res.status(200).json({
                message: "Package deactivated successfully",
                package: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to deactivate package"
            });

        }
    }
);

export default router;
