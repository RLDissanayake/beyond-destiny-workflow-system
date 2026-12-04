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

            const result =await pool.query(
                `SELECT *
                FROM package_categories
                ORDER BY display_order ASC, category_id ASC`
            );

            return res.status(200).json(result.rows);

        } catch(error) {
            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve categories"
            });
        }
    }
);

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {
        
        const categoryID = Number(req.params.id);

          if (
                !Number.isInteger(categoryID) ||
                categoryID <= 0 ||
                categoryID > 2147483647
            ) {
                return res.status (400).json({
                    message:"Invalid category ID"
                });
            }

        try {
              const result = await pool.query(
                    `SELECT *
                    FROM package_categories
                    WHERE category_id = $1`,
                    [categoryID]
                );

                if(result.rows.length ===0){
                    return res.status(404).json({
                        message: "Category not found"
                    });
                }

                return res.status(200).json(result.rows[0]);

            } catch (error) {
                console.error(error);

                return res.status(500).json({
                    message: "Failed to retrieve category"
                });
            }
        }
)

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),
    async(req, res) => {

        const{
            name,
            type_code,
            description,
            display_order = 1,
            is_active = true
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim()||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_active !== "boolean"
        ) {

            return res.status(400).json({
                message: "Please provide valide category details"
            });
        }

        try{

            const result = await pool.query(
                `INSERT INTO package_categories(
                name,
                type_code,
                description,
                display_order,
                is_active
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *`,

                [
                    name.trim(),
                    type_code || null,
                    description  || null,
                    display_order,
                    is_active
                ]
            );

            return res.status(201).json({
                message: "Category created successfully",
                category: result.rows[0]
            });
        } catch (error) {
            console.error(error);

            if(error.code === "23505") {
                return res.status(409).json({
                    message: "Category name or type code already exisits"
                });
            }

            return res.status(500).json({
                message: "Failed to create category"
            });
        }

    }
);


router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const categoryId = Number(req.params.id);

        if (
            !Number.isInteger(categoryId) ||
            categoryId <= 0 ||
            categoryId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        const {
            name,
            type_code,
            description,
            display_order,
            is_active
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(display_order) ||
            display_order <= 0 ||
            display_order > 2147483647 ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid category details"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE package_categories
                 SET
                    name = $1,
                    type_code = $2,
                    description = $3,
                    display_order = $4,
                    is_active = $5
                 WHERE category_id = $6
                 RETURNING *`,
                [
                    name.trim(),
                    type_code || null,
                    description || null,
                    display_order,
                    is_active,
                    categoryId
                ]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }

            return res.status(200).json({
                message: "Category updated successfully",
                category: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            if (error.code === "23505") {
                return res.status(409).json({
                    message: "Category name or type code already exists"
                });
            }

            return res.status(500).json({
                message: "Failed to update category"
            });

        }
    }
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const categoryId = Number(req.params.id);

        if (
            !Number.isInteger(categoryId) ||
            categoryId <= 0 ||
            categoryId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE package_categories
                 SET is_active = FALSE
                 WHERE category_id = $1
                 RETURNING *`,
                [categoryId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }

            return res.status(200).json({
                message: "Category deactivated successfully",
                category: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to deactivate category"
            });

        }
    }
);

export default router;
