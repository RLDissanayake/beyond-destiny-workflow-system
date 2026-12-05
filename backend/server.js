import express from "express";
import cors from "cors";
import pool from "./db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import authenticateToken from "./middleware/authMiddleware.js";
import authorizeRoles from "./middleware/roleMiddleware.js";
import clientRoutes from "./routes/clientRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import addonRoutes from "./routes/addonRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import taskTypeRoutes from "./routes/taskTypeRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import statusRoutes from "./routes/statusRoutes.js";
import { randomBytes as generateUserPassword } from "node:crypto";

const app = express();

const PORT = 3000;

app.use (cors());
app.use(express.json());

app.use ("/api/clients", clientRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/addons", addonRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/task-types", taskTypeRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/statuses", statusRoutes);

app.get("/api/health" ,(req,res) =>{
    res.send("Backend is WORKING");
});

app.get("/api/db-health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
    res.json({
        message: "Database is Working",
        time: result.rows[0].now
    });
} catch (error) {
    res.status(500).json({
        message: "Databse connection failed"
    });
}
    
});

app.post ("/api/auth/login", async (req,res)=> {
    const email = req.body.email;
    const password = req.body.password;
    
    if (!email || !password){
        return res.status(400).json({
            message: "Email and Password are required"
        });
    }
    
    try{

        const result = await pool.query(
    `SELECT
        u.user_id,
        u.user_name,
        u.user_email,
        u.password_hash,
        u.is_active,
        r.role_name AS role
     FROM users u
     JOIN roles r ON u.role_id = r.role_id
     WHERE u.user_email = $1`,
    [email]
);

//console.log("Users found:", result.rows.length);
//console.log("User:", result.rows[0]);

        
        if (result.rows.length === 0 ) {
            return res.status(401).json({
                message : "Invalid email or password"

            });
    }

    

    const user = result.rows[0];

    if(!user.is_active) {
        return res.status (403).json({
            message : "User account is inactive contact admin please."
        });
    }

       const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    //console.log("Password match:", passwordMatch);

    if (!passwordMatch) {
      return res.status(401).json({
        message : "Invalid email or password"
      });
    }

    const token = jwt.sign(
        {
            user_id: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "8h"
        }
    );

    res.json({
      message: "Login successful",
      token: token,
      user: {
        user_id: user.user_id,
        user_name: user.user_name,
        user_email: user.user_email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }

});

app.get (
    "/api/manager-test",
    authenticateToken,
    authorizeRoles("Manager"),
    (req,res) => {
        res.json ({
            message: "Manager Access Granted"
        });
    }
);

app.get("/api/protected", authenticateToken, (req, res) => {
    res.json({
        message: "Protected route accessed",
        user: req.user
    });
});


app.get(
    "/api/auth/staff-profile",
    authenticateToken,
    authorizeRoles("Staff"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    s.staff_id,
                    u.user_name,
                    u.user_email,
                    s.job_role
                 FROM staff s
                 JOIN users u ON s.user_id = u.user_id
                 JOIN roles r ON u.role_id = r.role_id
                 WHERE u.user_id = $1
                 AND u.is_active = true
                 AND s.is_active = true
                 AND r.role_name = 'Staff'`,
                [req.user.user_id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Staff profile not found"
                });
            }

            res.status(200).json(result.rows[0]);

        } catch (error) {
            console.error("Staff profile error:", error);

            res.status(500).json({
                message: "Failed to load staff profile"
            });
        }
    }
);


app.get(
    "/api/auth/admin-profile",
    authenticateToken,
    authorizeRoles("Administrator"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    u.user_id,
                    u.user_name,
                    u.user_email,
                    r.role_name
                 FROM users u
                 JOIN roles r ON u.role_id = r.role_id
                 WHERE u.user_id = $1
                 AND u.is_active = true
                 AND r.role_name = 'Administrator'`,
                [req.user.user_id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Administrator profile not found"
                });
            }

            res.status(200).json(result.rows[0]);

        } catch (error) {
            console.error("Admin profile error:", error);

            res.status(500).json({
                message: "Failed to load admin profile"
            });
        }
    }
);

app.get(
    "/api/admin/roles",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("roles", "view", "Administrator"),
    async (req, res) => {
        try {

            const result = await pool.query(`
                SELECT
                    r.role_id AS "roleId",

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'admin'
                        ELSE LOWER(REPLACE(r.role_name, ' ', '-'))
                    END AS id,

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'System Administrator'
                        ELSE r.role_name
                    END AS name,

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'admin'
                        WHEN r.role_name = 'Owner'
                        THEN 'owner'
                        WHEN r.role_name = 'Manager'
                        THEN 'manager'
                        WHEN r.role_name = 'Staff'
                        THEN 'staff'
                        ELSE 'custom'
                    END AS icon,

                    r.summary,
                    r.description,

                    (
                        r.role_name IN (
                            'Owner',
                            'Manager',
                            'Staff',
                            'Administrator'
                        )
                    ) AS "isSystemRole",

                    COALESCE(
                        jsonb_object_agg(
                            rp.module_key,
                            jsonb_build_object(
                                'view', rp.can_view,
                                'edit', rp.can_edit
                            )
                        ) FILTER (
                            WHERE rp.module_key IS NOT NULL
                        ),
                        '{}'::jsonb
                    ) AS permissions

                FROM roles r

                LEFT JOIN role_permissions rp
                    ON r.role_id = rp.role_id

                GROUP BY r.role_id

                ORDER BY CASE r.role_name
                    WHEN 'Owner' THEN 1
                    WHEN 'Staff' THEN 2
                    WHEN 'Manager' THEN 3
                    WHEN 'Administrator' THEN 4
                    ELSE 5
                END
            `);

            res.status(200).json(result.rows);

        } catch (error) {

            console.error("Get roles error:", error);

            res.status(500).json({
                message: "Failed to load roles"
            });
        }
    }
);

app.get(
    "/api/admin/roles/:roleId",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("roles", "view", "Administrator"),
    async (req, res) => {
        try {

            const { roleId } = req.params;

            const result = await pool.query(`
                SELECT
                    r.role_id AS "roleId",

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'admin'
                        ELSE LOWER(REPLACE(r.role_name, ' ', '-'))
                    END AS id,

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'System Administrator'
                        ELSE r.role_name
                    END AS name,

                    CASE
                        WHEN r.role_name = 'Administrator'
                        THEN 'admin'
                        WHEN r.role_name = 'Owner'
                        THEN 'owner'
                        WHEN r.role_name = 'Manager'
                        THEN 'manager'
                        WHEN r.role_name = 'Staff'
                        THEN 'staff'
                        ELSE 'custom'
                    END AS icon,

                    r.summary,
                    r.description,

                    (
                        r.role_name IN (
                            'Owner',
                            'Manager',
                            'Staff',
                            'Administrator'
                        )
                    ) AS "isSystemRole",

                    COALESCE(
                        jsonb_object_agg(
                            rp.module_key,
                            jsonb_build_object(
                                'view', rp.can_view,
                                'edit', rp.can_edit
                            )
                        ) FILTER (
                            WHERE rp.module_key IS NOT NULL
                        ),
                        '{}'::jsonb
                    ) AS permissions

                FROM roles r

                LEFT JOIN role_permissions rp
                    ON r.role_id = rp.role_id

                WHERE r.role_id::text = $1

                   OR (
                       CASE
                           WHEN r.role_name = 'Administrator'
                           THEN 'admin'
                           ELSE LOWER(REPLACE(r.role_name, ' ', '-'))
                       END
                   ) = $1

                GROUP BY r.role_id
            `, [roleId]);

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Role not found"
                });
            }

            res.status(200).json(result.rows[0]);

        } catch (error) {

            console.error("Get role details error:", error);

            res.status(500).json({
                message: "Failed to load role details"
            });
        }
    }
);


const SYSTEM_ROLE_NAMES = [
    'Owner',
    'Manager',
    'Staff',
    'Administrator'
];

const ADMIN_ROLE_MODULES = [
    'dashboard',
    'clients',
    'projects',
    'tasks',
    'staff',
    'feedback',
    'deliverables',
    'users',
    'roles',
    'settings',
    'profile'
];

function roleRequestError(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function requireModulePermission(moduleKey, action, requiredRole = null) {
    return async (req, res, next) => {
        try {

            const result = await pool.query(`
                SELECT rp.can_view, rp.can_edit
                FROM users u
                JOIN roles r
                    ON u.role_id = r.role_id
                JOIN role_permissions rp
                    ON r.role_id = rp.role_id
                WHERE u.user_id = $1
                AND rp.module_key = $2
                AND u.is_active = TRUE
                AND ($3::text IS NULL OR r.role_name = $3)
            `, [req.user.user_id, moduleKey, requiredRole]);

            const permission = result.rows[0];

            const allowed =
                action === 'edit'
                    ? permission?.can_edit === true
                    : permission?.can_view === true;

            if (!allowed) {
                return res.status(403).json({
                    message: "You do not have permission."
                });
            }

            next();

        } catch (error) {
            console.error("Permission check error:", error);

            res.status(500).json({
                message: "Failed to verify permissions."
            });
        }
    };
}

function normalizeRolePermissions(permissions = {}, modules) {

    return Object.fromEntries(
        modules.map(module => {

            const edit = permissions[module]?.edit === true;
            const view = permissions[module]?.view === true || edit;

            return [module, { view, edit }];
        })
    );
}

async function getRoleModules(client) {

    const result = await client.query(`
        SELECT DISTINCT module_key
        FROM role_permissions
    `);

    return [...new Set([
        ...ADMIN_ROLE_MODULES,
        ...result.rows.map(row => row.module_key)
    ])];
}

async function saveRolePermissions(client, roleId, permissions) {

    for (const [module, permission] of Object.entries(permissions)) {

        await client.query(`
            INSERT INTO role_permissions (
                role_id,
                module_key,
                can_view,
                can_edit
            )
            VALUES ($1, $2, $3, $4)

            ON CONFLICT (role_id, module_key)
            DO UPDATE SET
                can_view = EXCLUDED.can_view,
                can_edit = EXCLUDED.can_edit
        `, [
            roleId,
            module,
            permission.view,
            permission.edit
        ]);
    }
}

function validateCustomRoleName(name) {

    if (!name || name.length > 50) {
        throw roleRequestError(
            "Role name must contain 1 to 50 characters."
        );
    }

    const reservedNames = [
        ...SYSTEM_ROLE_NAMES,
        'Admin',
        'System Administrator'
    ].map(name => name.toLowerCase());

    if (
        reservedNames.includes(name.toLowerCase()) ||
        /^\d+$/.test(name)
    ) {
        throw roleRequestError("This role name is reserved.");
    }
}


// CREATE ROLE

app.post(
    "/api/admin/roles",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("roles", "edit", "Administrator"),
    async (req, res) => {

        let client;

        try {

            const name = req.body.name?.trim();
            const description = req.body.description?.trim();
            const summary = req.body.summary?.trim() || description;

            validateCustomRoleName(name);

            if (!description) {
                throw roleRequestError("Role description is required.");
            }

            client = await pool.connect();

            await client.query("BEGIN");

            // Prevent simultaneous duplicate role creation
            await client.query(
                "SELECT pg_advisory_xact_lock(482901)"
            );

            const duplicate = await client.query(`
                SELECT role_id
                FROM roles
                WHERE LOWER(role_name) = LOWER($1)
            `, [name]);

            if (duplicate.rows.length > 0) {
                throw roleRequestError(
                    "A role with this name already exists.",
                    409
                );
            }

            const result = await client.query(`
                INSERT INTO roles (
                    role_name,
                    summary,
                    description
                )
                VALUES ($1, $2, $3)
                RETURNING role_id
            `, [name, summary, description]);

            const roleId = result.rows[0].role_id;

            const modules = await getRoleModules(client);

            const permissions = normalizeRolePermissions(
                req.body.permissions,
                modules
            );

            await saveRolePermissions(
                client,
                roleId,
                permissions
            );

            await client.query("COMMIT");

            res.status(201).json({
                message: "Role created successfully.",
                roleId
            });

        } catch (error) {

            if (client) {
                await client.query("ROLLBACK");
            }

            console.error("Create role error:", error);

            res.status(error.status || 500).json({
                message: error.status
                    ? error.message
                    : "Failed to create role."
            });

        } finally {

            if (client) client.release();
        }
    }
);


// UPDATE ROLE

app.put(
    "/api/admin/roles/:roleId",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("roles", "edit", "Administrator"),
    async (req, res) => {

        let client;

        try {

            const { roleId } = req.params;

            const name = req.body.name?.trim();
            const description = req.body.description?.trim();
            const summary = req.body.summary?.trim() || description;

            if (!description) {
                throw roleRequestError("Description is required.");
            }

            client = await pool.connect();

            await client.query("BEGIN");

            await client.query(
                "SELECT pg_advisory_xact_lock(482901)"
            );

            const existing = await client.query(`
                SELECT role_id, role_name
                FROM roles
                WHERE role_id::text = $1
                FOR UPDATE
            `, [roleId]);

            if (existing.rows.length === 0) {
                throw roleRequestError("Role not found.", 404);
            }

            const currentRole = existing.rows[0];

            const isSystemRole = SYSTEM_ROLE_NAMES.includes(
                currentRole.role_name
            );

            let finalName = currentRole.role_name;

            // Default system role names cannot be changed
            if (!isSystemRole) {

                validateCustomRoleName(name);

                const duplicate = await client.query(`
                    SELECT role_id
                    FROM roles
                    WHERE LOWER(role_name) = LOWER($1)
                    AND role_id != $2
                `, [name, currentRole.role_id]);

                if (duplicate.rows.length > 0) {
                    throw roleRequestError(
                        "A role with this name already exists.",
                        409
                    );
                }

                finalName = name;
            }

            const modules = await getRoleModules(client);

            const permissions = normalizeRolePermissions(
                req.body.permissions,
                modules
            );

            // Protect essential Administrator permissions
            if (currentRole.role_name === 'Administrator') {

                if (
                    !permissions.roles.view ||
                    !permissions.roles.edit ||
                    !permissions.users.view ||
                    !permissions.profile.view
                ) {
                    throw roleRequestError(
                        "Essential Administrator permissions cannot be removed."
                    );
                }

                // Administrator does not require a dashboard
                permissions.dashboard = {
                    view: false,
                    edit: false
                };
            }

            await client.query(`
                UPDATE roles
                SET role_name = $1,
                    summary = $2,
                    description = $3
                WHERE role_id = $4
            `, [
                finalName,
                summary,
                description,
                currentRole.role_id
            ]);

            await saveRolePermissions(
                client,
                currentRole.role_id,
                permissions
            );

            await client.query("COMMIT");

            res.status(200).json({
                message: "Role updated successfully.",
                roleId: currentRole.role_id,
                name: finalName === 'Administrator'
                    ? 'System Administrator'
                    : finalName,
                summary,
                description,
                permissions
            });

        } catch (error) {

            if (client) {
                await client.query("ROLLBACK");
            }

            console.error("Update role error:", error);

            res.status(error.status || 500).json({
                message: error.status
                    ? error.message
                    : "Failed to update role."
            });

        } finally {

            if (client) client.release();
        }
    }
);


const ADMIN_ASSIGNABLE_ROLES = {
    owner: "Owner",
    manager: "Manager",
    staff: "Staff"
};

const ADMIN_USER_SELECT = `
    SELECT
        u.user_id,
        u.user_name,
        u.user_email,
        u.is_active,
        COALESCE(u.phone, s.phone, '') AS phone,
        r.role_id,
        r.role_name,
        CASE
            WHEN r.role_name = 'Staff'
            THEN s.staff_id
        END AS staff_id,
        CASE
            WHEN r.role_name = 'Staff'
            THEN s.job_role::text
        END AS job_type
    FROM users u
    JOIN roles r
        ON u.role_id = r.role_id
    LEFT JOIN staff s
        ON u.user_id = s.user_id
`;

function formatAdminUser(row) {

    return {
        id: row.user_id,

        staffId: row.staff_id == null
            ? null
            : `BD - ${String(row.staff_id).padStart(3, '0')}`,

        name: row.user_name,
        email: row.user_email,
        phone: row.phone,
        roleId: row.role_id,

        role: row.role_name === "Administrator"
            ? "admin"
            : row.role_name.toLowerCase(),

        roleName: row.role_name === "Administrator"
            ? "System Administrator"
            : row.role_name,

        jobType: row.job_type || "",
        isActive: row.is_active
    };
}


// GET ALL USERS

app.get(
    "/api/admin/users",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("users", "view", "Administrator"),
    async (req, res) => {

        try {

            const search = String(req.query.search || "").trim();

            const page = Math.max(
                1,
                parseInt(req.query.page, 10) || 1
            );

            const limit = Math.min(
                100,
                Math.max(1, parseInt(req.query.limit, 10) || 10)
            );

            const offset = (page - 1) * limit;

            const result = await pool.query(`
                ${ADMIN_USER_SELECT}
                WHERE
                    u.user_name ILIKE $1
                    OR u.user_email ILIKE $1
                    OR r.role_name ILIKE $1
                    OR COALESCE(s.job_role::text, '') ILIKE $1
                    OR COALESCE(s.staff_id::text, '') ILIKE $1
                    OR (
                        r.role_name = 'Staff'
                        AND (
                            'BD - ' || LPAD(s.staff_id::text, 3, '0')
                        ) ILIKE $1
                    )
                ORDER BY u.user_id
                LIMIT $2 OFFSET $3
            `, [`%${search}%`, limit, offset]);

            const count = await pool.query(`
                SELECT COUNT(*)::int AS total
                FROM users u
                JOIN roles r ON u.role_id = r.role_id
                LEFT JOIN staff s ON u.user_id = s.user_id
                WHERE
                    u.user_name ILIKE $1
                    OR u.user_email ILIKE $1
                    OR r.role_name ILIKE $1
                    OR COALESCE(s.job_role::text, '') ILIKE $1
                    OR COALESCE(s.staff_id::text, '') ILIKE $1
                    OR (
                        r.role_name = 'Staff'
                        AND (
                            'BD - ' || LPAD(s.staff_id::text, 3, '0')
                        ) ILIKE $1
                    )
            `, [`%${search}%`]);

            res.json({
                users: result.rows.map(formatAdminUser),
                total: count.rows[0].total,
                page,
                limit
            });

        } catch (error) {

            console.error("Get users error:", error);

            res.status(500).json({
                message: "Failed to load users."
            });

        }
    }
);


// GET INDIVIDUAL USER

app.get(
    "/api/admin/users/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("users", "view", "Administrator"),
    async (req, res) => {

        try {

            const result = await pool.query(`
                ${ADMIN_USER_SELECT}
                WHERE u.user_id::text = $1
            `, [req.params.id]);

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            res.json(formatAdminUser(result.rows[0]));

        } catch (error) {

            console.error("Get user error:", error);

            res.status(500).json({
                message: "Failed to load user details."
            });

        }
    }
);


// VALIDATE STAFF JOB TYPE

async function resolveAdminStaffJobType(client, jobType) {

    const result = await client.query(`
        SELECT unnest(
            enum_range(NULL::staff_job_enum)
        )::text AS value
    `);

    const normalize = value =>
        String(value)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');

    const match = result.rows.find(row =>
        normalize(row.value) === normalize(jobType)
    );

    if (!match) {

        const allowed = result.rows
            .map(row => row.value)
            .join(", ");

        throw roleRequestError(
            `Select a valid job type: ${allowed}`
        );
    }

    return match.value;
}


// CREATE OR UPDATE USER

async function saveAdminUser(req, res) {

    let client;

    try {

        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "")
            .trim()
            .toLowerCase();

        const phone = String(req.body.phone || "").trim();
        const role = String(req.body.role || "").toLowerCase();
        const jobType = String(req.body.jobType || "").trim();

        const roleName = ADMIN_ASSIGNABLE_ROLES[role];

        const editing = Boolean(req.params.id);

        if (!name || name.length > 100) {
            throw roleRequestError("Enter a valid full name.");
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 120
        ) {
            throw roleRequestError("Enter a valid email address.");
        }

        if (phone.length > 25) {
            throw roleRequestError("Contact number is too long.");
        }

        if (!roleName) {
            throw roleRequestError("Select a valid system role.");
        }

        if (role === "staff" && !jobType) {
            throw roleRequestError("Job type is required for Staff.");
        }

        client = await pool.connect();

        await client.query("BEGIN");

        await client.query(
            "SELECT pg_advisory_xact_lock(482902)"
        );

        let userId = null;
        let active = true;
        let temporaryPassword = null;

        if (editing) {

            const existing = await client.query(`
                SELECT u.user_id, u.is_active, r.role_name
                FROM users u
                JOIN roles r ON u.role_id = r.role_id
                WHERE u.user_id::text = $1
                FOR UPDATE OF u
            `, [req.params.id]);

            if (existing.rows.length === 0) {
                throw roleRequestError("User not found.", 404);
            }

            if (existing.rows[0].role_name === "Administrator") {
                throw roleRequestError(
                    "Administrator accounts are protected.",
                    403
                );
            }

            userId = existing.rows[0].user_id;
            active = existing.rows[0].is_active;

        }

        const duplicate = await client.query(`
            SELECT user_id
            FROM users
            WHERE LOWER(user_email) = LOWER($1)
            AND ($2::integer IS NULL OR user_id <> $2)
        `, [email, userId]);

        if (duplicate.rows.length > 0) {
            throw roleRequestError(
                "This email address is already registered.",
                409
            );
        }

        const roleResult = await client.query(`
            SELECT role_id
            FROM roles
            WHERE role_name = $1
        `, [roleName]);

        if (roleResult.rows.length === 0) {
            throw roleRequestError("Role not found.");
        }

        const roleId = roleResult.rows[0].role_id;

        let validJobType = null;

        if (role === "staff") {

            validJobType = await resolveAdminStaffJobType(
                client,
                jobType
            );

        }

        if (editing) {

            await client.query(`
                UPDATE users
                SET
                    user_name = $1,
                    user_email = $2,
                    phone = $3,
                    role_id = $4
                WHERE user_id = $5
            `, [name, email, phone, roleId, userId]);

        } else {

            temporaryPassword =
                generateUserPassword(18).toString("hex");

            const result = await client.query(`
                INSERT INTO users (
                    role_id,
                    user_name,
                    user_email,
                    phone,
                    password_hash,
                    is_active
                )
                VALUES (
                    $1, $2, $3, $4,
                    crypt($5, gen_salt('bf', 10)),
                    TRUE
                )
                RETURNING user_id
            `, [
                roleId,
                name,
                email,
                phone,
                temporaryPassword
            ]);

            userId = result.rows[0].user_id;

        }

        // Create or update the linked Staff record

        if (role === "staff") {

            await client.query(`
                INSERT INTO staff (
                    user_id,
                    job_role,
                    phone,
                    is_active
                )
                VALUES (
                    $1,
                    $2::staff_job_enum,
                    $3,
                    $4
                )

                ON CONFLICT (user_id)
                DO UPDATE SET
                    job_role = EXCLUDED.job_role,
                    phone = EXCLUDED.phone,
                    is_active = EXCLUDED.is_active
            `, [
                userId,
                validJobType,
                phone,
                active
            ]);

        } else {

            // Preserve historical Staff records
            await client.query(`
                UPDATE staff
                SET is_active = FALSE
                WHERE user_id = $1
            `, [userId]);

        }

        const saved = await client.query(`
            ${ADMIN_USER_SELECT}
            WHERE u.user_id = $1
        `, [userId]);

        await client.query("COMMIT");

        res.status(editing ? 200 : 201).json({
            user: formatAdminUser(saved.rows[0]),
            message: editing
                ? "User updated successfully."
                : "User created successfully.",

            ...(temporaryPassword ? {
                temporaryPassword
            } : {})
        });

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Save user error:", error);

        const status = error.code === "23505"
            ? 409
            : error.status || 500;

        const message = error.code === "23505"
            ? "This email address is already registered."
            : error.status
                ? error.message
                : "Failed to save user.";

        res.status(status).json({ message });

    } finally {

        if (client) client.release();

    }
}


// ADD USER

app.post(
    "/api/admin/users",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("users", "edit", "Administrator"),
    saveAdminUser
);


// EDIT USER

app.put(
    "/api/admin/users/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("users", "edit", "Administrator"),
    saveAdminUser
);


// ACTIVATE OR DEACTIVATE USER

app.patch(
    "/api/admin/users/:id/active",
    authenticateToken,
    authorizeRoles("Administrator"),
    requireModulePermission("users", "edit", "Administrator"),
    async (req, res) => {

        let client;

        try {

            const { isActive } = req.body;

            if (typeof isActive !== "boolean") {
                throw roleRequestError("Invalid account status.");
            }

            client = await pool.connect();

            await client.query("BEGIN");

            const existing = await client.query(`
                SELECT u.user_id, r.role_name
                FROM users u
                JOIN roles r ON u.role_id = r.role_id
                WHERE u.user_id::text = $1
                FOR UPDATE OF u
            `, [req.params.id]);

            if (existing.rows.length === 0) {
                throw roleRequestError("User not found.", 404);
            }

            const user = existing.rows[0];

            if (user.role_name === "Administrator") {
                throw roleRequestError(
                    "Administrator accounts cannot be deactivated here.",
                    403
                );
            }

            await client.query(`
                UPDATE users
                SET is_active = $1
                WHERE user_id = $2
            `, [isActive, user.user_id]);

            await client.query(`
                UPDATE staff
                SET is_active = $1
                WHERE user_id = $2
            `, [
                isActive && user.role_name === "Staff",
                user.user_id
            ]);

            await client.query("COMMIT");

            res.json({
                message: isActive
                    ? "User activated successfully."
                    : "User deactivated successfully."
            });

        } catch (error) {

            if (client) {
                await client.query("ROLLBACK");
            }

            console.error("Account status error:", error);

            res.status(error.status || 500).json({
                message: error.status
                    ? error.message
                    : "Failed to update account status."
            });

        } finally {

            if (client) client.release();

        }
    }
);


// OWNER - VIEW CLIENTS

app.get(
    [
        "/api/owner/clients",
        "/api/owner/clients/:id"
    ],
    authenticateToken,
    authorizeRoles("Owner"),
    requireModulePermission("clients", "view", "Owner"),
    async (req, res) => {

        try {

            const result = await pool.query(`
                SELECT
                    c.client_id AS id,
                    c.bride_full_name,
                    c.groom_full_name,

                    CONCAT_WS(
                        ' & ',
                        c.bride_full_name,
                        c.groom_full_name
                    ) AS client_name,

                    c.primary_contact,
                    c.email,
                    c.address,

                    to_jsonb(c)->>'event_type' AS event_type,
                    to_jsonb(c)->>'function_date' AS function_date,
                    to_jsonb(c)->>'session' AS session,
                    to_jsonb(c)->>'location' AS location,
                    to_jsonb(c)->>'selected_package' AS selected_package,
                    to_jsonb(c)->>'additional_details' AS additional_details

                FROM clients c

                WHERE (
                    $1::text IS NULL
                    OR c.client_id::text = $1
                )

                ORDER BY c.client_id DESC
            `, [req.params.id ?? null]);

            if (req.params.id) {

                if (result.rows.length === 0) {
                    return res.status(404).json({
                        message: "Client not found."
                    });
                }

                return res.json(result.rows[0]);
            }

            res.json(result.rows);

        } catch (error) {

            console.error("Owner clients error:", error);

            res.status(500).json({
                message: "Failed to load clients."
            });

        }
    }
);


// OWNER - VIEW PROJECTS

app.get(
    [
        "/api/owner/projects",
        "/api/owner/projects/:id"
    ],
    authenticateToken,
    authorizeRoles("Owner"),
    requireModulePermission("projects", "view", "Owner"),
    async (req, res) => {

        try {

            const result = await pool.query(`
                SELECT
                    p.project_id AS id,
                    p.client_id,

                    to_jsonb(p)->>'project_code' AS project_code,
                    to_jsonb(p)->>'project_name' AS project_name,
                    to_jsonb(p)->>'event_date' AS event_date,
                    to_jsonb(p)->>'deadline' AS deadline,

                    COALESCE(
                        to_jsonb(p)->>'current_stage',
                        to_jsonb(p)->>'project_status',
                        to_jsonb(p)->>'status'
                    ) AS current_stage,

                    to_jsonb(p)->>'notes' AS notes,

                    CONCAT_WS(
                        ' & ',
                        c.bride_full_name,
                        c.groom_full_name
                    ) AS client_name

                FROM projects p

                LEFT JOIN clients c
                    ON p.client_id = c.client_id

                WHERE (
                    $1::text IS NULL
                    OR p.project_id::text = $1
                )

                ORDER BY p.project_id DESC
            `, [req.params.id ?? null]);

            if (req.params.id) {

                if (result.rows.length === 0) {
                    return res.status(404).json({
                        message: "Project not found."
                    });
                }

                return res.json(result.rows[0]);
            }

            res.json(result.rows);

        } catch (error) {

            console.error("Owner projects error:", error);

            res.status(500).json({
                message: "Failed to load projects."
            });

        }
    }
);


// OWNER - PROFILE

app.get(
    "/api/auth/owner-profile",
    authenticateToken,
    authorizeRoles("Owner"),
    requireModulePermission("profile", "view", "Owner"),
    async (req, res) => {

        try {

            const result = await pool.query(`
                SELECT
                    u.user_id,
                    u.user_name,
                    u.user_email,
                    r.role_name

                FROM users u

                JOIN roles r
                    ON u.role_id = r.role_id

                WHERE u.user_id = $1
                AND u.is_active = TRUE
                AND r.role_name = 'Owner'
            `, [req.user.user_id]);

            if (result.rows.length === 0) {

                return res.status(404).json({
                    message: "Owner profile not found."
                });

            }

            res.json(result.rows[0]);

        } catch (error) {

            console.error("Owner profile error:", error);

            res.status(500).json({
                message: "Failed to load owner profile."
            });

        }
    }
);


app.listen (PORT, () => {
    console.log(`Server is running ${PORT}.`);
});

