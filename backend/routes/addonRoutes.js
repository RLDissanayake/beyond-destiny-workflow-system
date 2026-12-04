import express from "express";
import pool from "../db.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import authenticateToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        try {

            const result = await pool.query(
                `SELECT a.*, c.name AS category_name, c.is_active AS category_active
                 FROM add_ons a JOIN package_categories c ON a.category_id = c.category_id
                 ORDER BY a.display_order ASC, a.add_on_id ASC`
            );

            return res.status(200).json(result.rows);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve add-ons"
            });

        }
    }
);

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const addonId = Number(req.params.id);

        if (
            !Number.isInteger(addonId) ||
            addonId <= 0 ||
            addonId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid add-on ID"
            });
        }

        try {

            const result = await pool.query(
                `SELECT *
                 FROM add_ons
                 WHERE add_on_id = $1`,
                [addonId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Add-on not found"
                });
            }

            return res.status(200).json(result.rows[0]);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve add-on"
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
            name,
            category_id,
            pricing_model,
            base_price,
            description,
            display_order = 1,
            is_active = true
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(category_id) ||
            category_id <= 0 ||
            category_id > 2147483647 ||
            !["Fixed Price", "On Request"].includes(pricing_model) ||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid add-on details"
            });
        }

        if (
            pricing_model === "Fixed Price" &&
            (
                typeof base_price !== "number" ||
                !Number.isFinite(base_price) ||
                base_price < 0
            )
        ) {
            return res.status(400).json({
                message: "Please provide a valid base price"
            });
        }

        try {

            const result = await pool.query(
                `INSERT INTO add_ons (
                    name,
                    category_id,
                    pricing_model,
                    base_price,
                    description,
                    display_order,
                    is_active
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING *`,
                [
                    name.trim(),
                    category_id,
                    pricing_model,
                    pricing_model === "On Request" ? null : base_price,
                    description || null,
                    display_order,
                    is_active
                ]
            );

            return res.status(201).json({
                message: "Add-on created successfully",
                addon: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            if (error.code === "23503") {
                return res.status(400).json({
                    message: "Selected category does not exist"
                });
            }

            return res.status(500).json({
                message: "Failed to create add-on"
            });

        }
    }
);

router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const addonId = Number(req.params.id);

        if (
            !Number.isInteger(addonId) ||
            addonId <= 0 ||
            addonId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid add-on ID"
            });
        }

        const {
            name,
            category_id,
            pricing_model,
            base_price,
            description,
            display_order,
            is_active
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(category_id) ||
            category_id <= 0 ||
            category_id > 2147483647 ||
            !["Fixed Price", "On Request"].includes(pricing_model) ||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid add-on details"
            });
        }

        if (
            pricing_model === "Fixed Price" &&
            (
                typeof base_price !== "number" ||
                !Number.isFinite(base_price) ||
                base_price < 0
            )
        ) {
            return res.status(400).json({
                message: "Please provide a valid base price"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE add_ons
                 SET
                    name = $1,
                    category_id = $2,
                    pricing_model = $3,
                    base_price = $4,
                    description = $5,
                    display_order = $6,
                    is_active = $7
                 WHERE add_on_id = $8
                 RETURNING *`,
                [
                    name.trim(),
                    category_id,
                    pricing_model,
                    pricing_model === "On Request" ? null : base_price,
                    description || null,
                    display_order,
                    is_active,
                    addonId
                ]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Add-on not found"
                });
            }

            return res.status(200).json({
                message: "Add-on updated successfully",
                addon: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            if (error.code === "23503") {
                return res.status(400).json({
                    message: "Selected category does not exist"
                });
            }

            return res.status(500).json({
                message: "Failed to update add-on"
            });

        }
    }
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const addonId = Number(req.params.id);

        if (
            !Number.isInteger(addonId) ||
            addonId <= 0 ||
            addonId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid add-on ID"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE add_ons
                 SET is_active = FALSE
                 WHERE add_on_id = $1
                 RETURNING *`,
                [addonId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Add-on not found"
                });
            }

            return res.status(200).json({
                message: "Add-on deactivated successfully",
                addon: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to deactivate add-on"
            });

        }
    }
);

export default router;
