import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import ownerReadAccess from "../middleware/ownerReadAccess.js";
import {
    getProjectWorkflow
} from "../services/workflowService.js";

import { createAssignedTask, validId, fail } from "../services/taskAssignmentService.js";

const router = express.Router();

const managerOnly = [
    authenticateToken,
    authorizeRoles("Manager")
];

const projectRead = [authenticateToken, ownerReadAccess("projects", "Manager")];


const projectQuery = `
    SELECT
        p.*,
        p.event_date::text AS event_date,
        p.deadline::text AS deadline,

        c.bride_full_name,
        c.groom_full_name,

        CONCAT_WS(
            ' & ',
            c.groom_full_name,
            c.bride_full_name
        ) AS client_name,

        c.primary_contact,
        c.email,
        c.event_type,
        c.location,
        c.package_id,
        c.selected_package,
        c.package_price,

        COALESCE(ts.total_tasks, 0) AS total_tasks,
        COALESCE(ts.completed_tasks, 0) AS completed_tasks,

        CASE
            WHEN COALESCE(ts.total_tasks, 0) = 0 THEN 0
            ELSE ROUND(
                ts.completed_tasks * 100.0 /
                ts.total_tasks
            )::integer
        END AS task_progress

    FROM projects p

    JOIN clients c
        ON p.client_id = c.client_id

    LEFT JOIN LATERAL (
        SELECT
            COUNT(*)::integer AS total_tasks,

            COUNT(*) FILTER (
                WHERE t.status = 'Completed'
            )::integer AS completed_tasks

        FROM tasks t
        WHERE t.project_id = p.project_id
    ) ts ON TRUE
`;

function handleError(res, error, message) {

    if (error.httpStatus) {
        return res.status(error.httpStatus).json({ message: error.message });
    }

    console.error(error);

    if (error.code === "23505") {
        return res.status(409).json({
            message: error.constraint === "projects_unique_client"
                ? "A project has already been created for this client."
                : "A record with this unique value already exists."
        });
    }

    if (
        ["22007", "22008", "22P02", "22001", "23502"]
            .includes(error.code)
    ) {
        return res.status(400).json({
            message: "Invalid or missing project details."
        });
    }

    if (error.code === "23503") {
        return res.status(409).json({
            message: "The related record no longer exists."
        });
    }

    return res.status(500).json({ message });
}


router.get(
    "/",
    ...projectRead,

    async (req, res) => {

        try {

            const result = await pool.query(
                `${projectQuery}
                 ORDER BY p.created_at DESC NULLS LAST,
                          p.project_id DESC`
            );

            return res.status(200).json(result.rows);

        } catch (error) {

            return handleError(
                res,
                error,
                "Failed to retrieve projects."
            );
        }
    }
);


router.post("/", ...managerOnly, async (req, res) => {
    const {
        client_id, project_name, event_date, deadline, notes,
        assignments = []
    } = req.body || {};

    if (!validId(client_id)) {
        return res.status(400).json({ message: "Please select a valid client." });
    }
    if (!Array.isArray(assignments)) {
        return res.status(400).json({ message: "Assignments must be an array." });
    }
    if (!validId(req.user?.user_id)) {
        return res.status(401).json({ message: "Invalid user session." });
    }
    if (project_name != null && typeof project_name !== "string") {
        return res.status(400).json({ message: "Invalid project name." });
    }

    const clientId = Number(client_id);
    let db;

    try {
        db = await pool.connect();
        await db.query("BEGIN");

        const clientResult = await db.query(
            `SELECT * FROM clients WHERE client_id = $1 FOR UPDATE`,
            [clientId]
        );
        if (!clientResult.rows.length) fail(404, "Client not found.");
        const client = clientResult.rows[0];

        const existingProject = await db.query(
            `SELECT project_id, project_code FROM projects WHERE client_id = $1`,
            [clientId]
        );
        if (existingProject.rows.length) {
            fail(409, "A project has already been created for this client.");
        }

        const projectName = project_name?.trim() ||
            [client.groom_full_name, client.bride_full_name].filter(Boolean).join(" & ");
        const projectDate = event_date || client.function_date;
        if (!projectDate) fail(400, "Event date is required.");

        const result = await db.query(
            `WITH next_project AS (
                SELECT nextval('projects_project_id_seq')::integer AS id
             )
             INSERT INTO projects (
                project_id, client_id, project_code, project_name,
                event_date, current_stage, deadline, notes
             )
             SELECT id, $1, 'P' || LPAD(id::text, GREATEST(3, LENGTH(id::text)), '0'),
                    $2, $3::date, 'Filtering', $4::date, $5
             FROM next_project
             RETURNING *`,
            [clientId, projectName, projectDate, deadline || null, notes || null]
        );

        const project = result.rows[0];
        const savedAssignments = [];

        for (const assignment of assignments) {
            savedAssignments.push(await createAssignedTask(
                db, project.project_id, assignment, req.user.user_id
            ));
        }

        await db.query("COMMIT");
        return res.status(201).json({
            message: "Project created successfully.",
            project,
            assignments: savedAssignments
        });
    } catch (error) {
        if (db) {
            try { await db.query("ROLLBACK"); }
            catch (rollbackError) { console.error(rollbackError); }
        }
        return handleError(res, error, "Failed to create project.");
    } finally {
        if (db) db.release();
    }
});


router.get(
    "/:id",
    ...projectRead,

    async (req, res) => {

        try {

            const result = await pool.query(
                `${projectQuery}

                 WHERE p.project_id::text = $1
                 OR p.project_code = $1`,

                [req.params.id]
            );

            if (result.rows.length === 0) {

                return res.status(404).json({
                    message: "Project not found."
                });
            }

            return res.status(200).json(
                result.rows[0]
            );

        } catch (error) {

            return handleError(
                res,
                error,
                "Failed to retrieve project."
            );
        }
    }
);


router.put(
    "/:id",
    ...managerOnly,

    async (req, res) => {

        const allowedFields = [
            "project_name",
            "event_date",
            "deadline",
            "notes"
        ];

        const fields = allowedFields.filter(
            field =>
                Object.prototype.hasOwnProperty.call(
                    req.body,
                    field
                )
        );

        if (fields.length === 0) {

            return res.status(400).json({
                message: "No project details provided."
            });
        }

        if (
            fields.includes("project_name") &&
            !req.body.project_name?.trim()
        ) {
            return res.status(400).json({
                message: "Project name is required."
            });
        }

        if (
            fields.includes("event_date") &&
            !req.body.event_date
        ) {
            return res.status(400).json({
                message: "Event date is required."
            });
        }

        try {

            const values = fields.map(field => {

                if (
                    field === "deadline" ||
                    field === "notes"
                ) {
                    return req.body[field] || null;
                }

                return req.body[field];
            });

            const setClause = fields.map(
                (field, index) =>
                    `${field} = $${index + 1}`
            ).join(", ");

            values.push(req.params.id);

            const idPosition = values.length;

            const result = await pool.query(
                `UPDATE projects

                 SET ${setClause}

                 WHERE project_id::text = $${idPosition}
                 OR project_code = $${idPosition}

                 RETURNING *`,

                values
            );

            if (result.rows.length === 0) {

                return res.status(404).json({
                    message: "Project not found."
                });
            }

            return res.status(200).json({
                message: "Project updated successfully.",
                project: result.rows[0]
            });

        } catch (error) {

            return handleError(
                res,
                error,
                "Failed to update project."
            );
        }
    }
);

router.get(
    "/:id/workflow",
    ...projectRead,

    async (req, res) => {

        try {

            const result = await pool.query(
                `SELECT project_id
                 FROM projects
                 WHERE project_id::text = $1
                    OR project_code = $1`,
                [req.params.id]
            );

            if (!result.rows.length) {
                return res.status(404).json({
                    message: "Project not found."
                });
            }

            const workflow = await getProjectWorkflow(
                pool,
                result.rows[0].project_id
            );

            return res.status(200).json(workflow);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve project workflow."
            });
        }
    }
);

router.get(
    "/:id/tasks",
    ...projectRead,

    async (req, res) => {

        try {

            const projectResult = await pool.query(
                `SELECT project_id
                 FROM projects
                 WHERE project_id::text = $1
                    OR project_code = $1`,
                [req.params.id]
            );

            if (!projectResult.rows.length) {
                return res.status(404).json({
                    message: "Project not found."
                });
            }

            const result = await pool.query(
                `SELECT
                    t.*,
                    tt.type_name AS task_type,

                    COALESCE(
                        (
                            SELECT json_agg(
                                json_build_object(
                                    'staff_id', s.staff_id,
                                    'user_id', u.user_id,
                                    'staff_name', u.user_name,
                                    'job_role', s.job_role,
                                    'assignment_status',
                                    a.assignment_status
                                )
                            )
                            FROM task_assignments a
                            JOIN staff s
                                ON a.staff_id = s.staff_id
                            JOIN users u
                                ON s.user_id = u.user_id
                            WHERE a.task_id = t.task_id
                              AND a.end_date IS NULL
                        ),
                        '[]'::json
                    ) AS assigned_staff

                 FROM tasks t

                 LEFT JOIN task_types tt
                    ON t.task_type_id = tt.task_type_id

                 WHERE t.project_id = $1

                 ORDER BY t.created_at ASC,
                          t.task_id ASC`,

                [projectResult.rows[0].project_id]
            );

            return res.status(200).json(result.rows);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Failed to retrieve project tasks."
            });
        }
    }
);



router.patch(
    "/:id/verify-stage",
    ...managerOnly,

    async (req, res) => {

        const {
            stage,
            status,
            notes
        } = req.body;

        const deliveryStages = [
            "Album",
            "Enlargement",
            "Video",
            "Ready to Deliver",
            "Done & Dusted"
        ];

        if (
            !deliveryStages.includes(stage) ||
            !["Completed", "Not Applicable"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid stage or verification status."
            });
        }

        if (
            status === "Not Applicable" &&
            (
                !deliveryStages.slice(0, 3).includes(stage) ||
                typeof notes !== "string" ||
                !notes.trim()
            )
        ) {
            return res.status(400).json({
                message: "Provide a valid reason for marking this stage as not applicable."
            });
        }

        let db;

        try {

            db = await pool.connect();

            await db.query("BEGIN");

            const reject = async (code, message) => {
                await db.query("ROLLBACK");
                return res.status(code).json({ message });
            };


            const result = await db.query(
                `SELECT *
                 FROM projects
                 WHERE project_id::text = $1
                    OR project_code = $1
                 FOR UPDATE`,
                [req.params.id]
            );

            if (!result.rows.length) {
                return await reject(404, "Project not found.");
            }

            const project = result.rows[0];

            if (project.current_stage === "Done & Dusted") {
                return await reject(
                    409,
                    "This project is already completed."
                );
            }


            const verificationResult = await db.query(
                `SELECT stage_name, verification_status
                 FROM project_stage_verifications
                 WHERE project_id = $1`,
                [project.project_id]
            );

            const verifiedStages = new Set(
                verificationResult.rows.map(
                    item => item.stage_name
                )
            );

            if (verifiedStages.has(stage)) {
                return await reject(
                    409,
                    "This stage has already been verified."
                );
            }

            const stageIndex = deliveryStages.indexOf(stage);

            const expectedStage =
                deliveryStages.find(
                    item => !verifiedStages.has(item)
                );

            if (
                stage !== expectedStage ||
                (
                    stage !== "Done & Dusted" &&
                    project.current_stage !== stage
                ) ||
                (
                    stage === "Done & Dusted" &&
                    project.current_stage !== "Ready to Deliver"
                )
            ) {
                return await reject(
                    409,
                    "Complete the previous workflow stages first."
                );
            }


            if (
                stage === "Ready to Deliver" ||
                stage === "Done & Dusted"
            ) {

                const pendingResult = await db.query(
                    `SELECT COUNT(*)::integer AS pending
                     FROM tasks
                     WHERE project_id = $1
                       AND status IS DISTINCT FROM 'Completed'`,
                    [project.project_id]
                );

                if (pendingResult.rows[0].pending > 0) {
                    return await reject(
                        409,
                        "Complete all assigned tasks first."
                    );
                }
            }


            const verification = await db.query(
                `INSERT INTO project_stage_verifications (
                    project_id,
                    stage_name,
                    verification_status,
                    notes,
                    verified_by_user_id
                 )
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [
                    project.project_id,
                    stage,
                    status,
                    notes || null,
                    req.user.user_id
                ]
            );


            let nextStage;

            if (stage === "Done & Dusted") {
                nextStage = "Done & Dusted";

            } else if (stage === "Ready to Deliver") {
                nextStage = "Ready to Deliver";

            } else {
                nextStage = deliveryStages[stageIndex + 1];
            }

            const updatedProject = await db.query(
                `UPDATE projects
                 SET current_stage = $1
                 WHERE project_id = $2
                 RETURNING *`,
                [
                    nextStage,
                    project.project_id
                ]
            );

            await db.query("COMMIT");

            return res.status(200).json({
                message: `${stage} verified successfully.`,
                verification: verification.rows[0],
                project: updatedProject.rows[0]
            });

        } catch (error) {

            if (db) {
                try {
                    await db.query("ROLLBACK");
                } catch (rollbackError) {
                    console.error(rollbackError);
                }
            }

            console.error(error);

            return res.status(500).json({
                message: "Failed to verify project stage."
            });

        } finally {

            if (db) {
                db.release();
            }
        }
    }
);

export default router;
