import { assertTaskCanBeAdded } from "./workflowService.js";

const priorities = ["Low", "Medium", "High", "Urgent"];

export function validId(value) {
    const id = Number(value);
    return (typeof value === "number" || typeof value === "string") &&
        Number.isInteger(id) && id > 0 && id <= 2147483647;
}

export function fail(status, message) {
    const error = new Error(message);
    error.httpStatus = status;
    throw error;
}

export async function createAssignedTask(db, projectId, data, userId) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        fail(400, "Invalid task assignment.");
    }

    const { task_type_id, staff_id, title, description, deadline, priority = "Medium" } = data;

    if (!validId(projectId) || !validId(task_type_id) || !validId(staff_id)) {
        fail(400, "Select a valid project, task type and staff member.");
    }
    if (!validId(userId)) fail(401, "Invalid user session.");
    if (!priorities.includes(priority)) fail(400, "Invalid priority.");
    if (typeof deadline !== "string" || !deadline.trim()) {
        fail(400, "Task deadline is required.");
    }
    if ((title != null && typeof title !== "string") ||
        (description != null && typeof description !== "string")) {
        fail(400, "Invalid task title or description.");
    }

    const taskDeadline = /^\d{4}-\d{2}-\d{2}$/.test(deadline)
        ? `${deadline}T23:59:59+05:30`
        : deadline;

    const projectResult = await db.query(
        `SELECT project_id, current_stage
         FROM projects
         WHERE project_id = $1
         FOR UPDATE`,
        [projectId]
    );

    if (!projectResult.rows.length) fail(404, "Project not found.");
    if (projectResult.rows[0].current_stage === "Done & Dusted") {
        fail(409, "This project is already completed.");
    }

    const typeResult = await db.query(
    `SELECT *
     FROM task_types
     WHERE task_type_id = $1
     FOR SHARE`,
    [task_type_id]
);

if (!typeResult.rows.length) {
    fail(404, "Task type not found.");
}

if (!typeResult.rows[0].is_active) {
    fail(409, "This task type is inactive.");
}

    assertTaskCanBeAdded(projectResult.rows[0].current_stage, typeResult.rows[0].type_name);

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
    if (!staffResult.rows.length) fail(404, "Active staff member not found.");

    const taskResult = await db.query(
        `INSERT INTO tasks (
            project_id, task_type_id, title, description,
            priority, is_urgent, status, deadline
         ) VALUES ($1, $2, $3, $4, $5, $6, 'Not Started', $7)
         RETURNING *`,
        [projectId, task_type_id, title?.trim() || typeResult.rows[0].type_name,
         description || null, priority, priority === "Urgent", taskDeadline]
    );
    const task = taskResult.rows[0];

    const assignmentResult = await db.query(
        `INSERT INTO task_assignments (task_id, staff_id, assignment_status)
         VALUES ($1, $2, 'Assigned') RETURNING *`,
        [task.task_id, staff_id]
    );

    await db.query(
        `INSERT INTO task_status_history (
            task_id, previous_status, new_status, changed_by_user_id, note
         ) VALUES ($1, NULL, 'Not Started', $2, $3)`,
        [task.task_id, userId, "Task created and assigned by Manager."]
    );

    return { task, assignment: assignmentResult.rows[0] };
}
