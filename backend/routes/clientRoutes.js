import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const {
            bride_full_name,
            groom_full_name,
            primary_contact,
            email,
            address,
            event_type,
            function_date,
            session,
            location,
            selected_package,
            additional_details
        } = req.body;

        if (
            !bride_full_name ||
            !groom_full_name ||
            !primary_contact ||
            !email ||
            !event_type ||
            !function_date ||
            !selected_package
        ) {
            return res.status(400).json({
                message: "Please fill in all required client details"
            });
        }

        let dbClient;

        try {

            dbClient = await pool.connect();

            await dbClient.query("BEGIN");

            const clientResult = await dbClient.query(
                `INSERT INTO clients (
                    bride_full_name,
                    groom_full_name,
                    primary_contact,
                    email,
                    address,
                    event_type,
                    function_date,
                    session,
                    location,
                    selected_package,
                    additional_details
                )
                VALUES ($1, $2, $3, $4, $5, $6,
                        $7, $8, $9, $10, $11)
                RETURNING *`,

                [
                    bride_full_name,
                    groom_full_name,
                    primary_contact,
                    email,
                    address || null,
                    event_type,
                    function_date,
                    session || null,
                    location || null,
                    selected_package,
                    additional_details || null
                ]
            );

            const newClient = clientResult.rows[0];

            await dbClient.query("COMMIT");

            return res.status(201).json({
                message: "Client created successfully",
                client: newClient
            });

        } catch (error) {

            if (dbClient) {
                try {
                    await dbClient.query("ROLLBACK");
                } catch (rollbackError) {
                    console.error(rollbackError);
                }
            }

            console.error(error);

            return res.status(500).json({
                message: "Failed to create client"
            });

        } finally {

            if (dbClient) {
                dbClient.release();
            }

        }
    }
);


router.get(
    "/",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        try {

            const result = await pool.query(
                `SELECT *
                 FROM clients
                 ORDER BY client_id DESC`
            );

            return res.status(200).json(result.rows);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve clients"
            });

        }
    }
);

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const clientId = Number(req.params.id);

        if (
            !Number.isInteger(clientId) ||
            clientId <= 0 ||
            clientId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        try {

            const result = await pool.query(
                `SELECT *
                 FROM clients
                 WHERE client_id = $1`,
                [clientId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Client not found"
                });
            }

            return res.status(200).json(result.rows[0]);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve client"
            });

        }
    }
);

router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Manager"),
    async (req, res) => {

        const clientId = Number(req.params.id);

        if (
            !Number.isInteger(clientId) ||
            clientId <= 0 ||
            clientId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid client ID"
            });
        }

        const {
            bride_full_name,
            groom_full_name,
            primary_contact,
            email,
            address,
            event_type,
            function_date,
            session,
            location,
            selected_package,
            additional_details
        } = req.body;

        if (
            !bride_full_name ||
            !groom_full_name ||
            !primary_contact ||
            !email ||
            !event_type ||
            !function_date ||
            !selected_package
        ) {
            return res.status(400).json({
                message: "Please fill in all required client details"
            });
        }

        try {

            const result = await pool.query(
                `UPDATE clients
                 SET
                    bride_full_name = $1,
                    groom_full_name = $2,
                    primary_contact = $3,
                    email = $4,
                    address = $5,
                    event_type = $6,
                    function_date = $7,
                    session = $8,
                    location = $9,
                    selected_package = $10,
                    additional_details = $11
                 WHERE client_id = $12
                 RETURNING *`,

                [
                    bride_full_name,
                    groom_full_name,
                    primary_contact,
                    email,
                    address || null,
                    event_type,
                    function_date,
                    session || null,
                    location || null,
                    selected_package,
                    additional_details || null,
                    clientId
                ]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Client not found"
                });
            }

            return res.status(200).json({
                message: "Client updated successfully",
                client: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to update client"
            });

        }
    }
);

export default router;
