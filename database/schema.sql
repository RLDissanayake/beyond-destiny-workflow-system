-- Beyond Destiny Neon Database Schema
-- Generated on 2026-12-06T01:33:56.023Z

CREATE TABLE IF NOT EXISTS add_ons (
    add_on_id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL,
    name CHARACTER VARYING(150) NOT NULL,
    pricing_model CHARACTER VARYING(30) NOT NULL,
    base_price NUMERIC,
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS client_add_ons (
    client_id INTEGER NOT NULL,
    add_on_id INTEGER NOT NULL,
    addon_name CHARACTER VARYING(150) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    agreed_price NUMERIC
);

CREATE TABLE IF NOT EXISTS clients (
    client_id SERIAL PRIMARY KEY,
    bride_full_name CHARACTER VARYING(120) NOT NULL,
    groom_full_name CHARACTER VARYING(120) NOT NULL,
    primary_contact CHARACTER VARYING(25) NOT NULL,
    email CHARACTER VARYING(120),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    event_type CHARACTER VARYING(50),
    function_date DATE,
    session CHARACTER VARYING(50),
    selected_package CHARACTER VARYING(100),
    location CHARACTER VARYING(150),
    additional_details TEXT,
    package_id INTEGER,
    package_price NUMERIC
);

CREATE TABLE IF NOT EXISTS manager_status_settings (
    status_id SERIAL PRIMARY KEY,
    name CHARACTER VARYING(100) NOT NULL,
    color CHARACTER VARYING(7) NOT NULL,
    description CHARACTER VARYING(100) NOT NULL,
    default_task_state TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS package_categories (
    category_id SERIAL PRIMARY KEY,
    name CHARACTER VARYING(150) NOT NULL,
    type_code CHARACTER VARYING(50),
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packages (
    package_id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL,
    name CHARACTER VARYING(150) NOT NULL,
    event_type CHARACTER VARYING(100) NOT NULL,
    base_price NUMERIC NOT NULL,
    description TEXT,
    inclusions TEXT,
    is_recommended BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    variants JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS project_checklist_items (
    project_id INTEGER NOT NULL,
    item_key TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT false,
    updated_by_user_id INTEGER,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_stage_verifications (
    verification_id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    stage_name CHARACTER VARYING(50) NOT NULL,
    verification_status CHARACTER VARYING(30) NOT NULL,
    notes TEXT,
    verified_by_user_id INTEGER,
    verified_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    project_id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL,
    project_code CHARACTER VARYING(30) NOT NULL,
    project_name CHARACTER VARYING(150) NOT NULL,
    event_date DATE NOT NULL,
    current_stage CHARACTER VARYING(50) DEFAULT 'Filtering'::character varying,
    deadline DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id INTEGER NOT NULL,
    module_key CHARACTER VARYING(50) NOT NULL,
    can_view BOOLEAN NOT NULL DEFAULT false,
    can_edit BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS roles (
    role_id SERIAL PRIMARY KEY,
    role_name CHARACTER VARYING(50) NOT NULL,
    summary TEXT DEFAULT ''::text,
    description TEXT DEFAULT ''::text
);

CREATE TABLE IF NOT EXISTS staff (
    staff_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    job_role staff_job_enum NOT NULL,
    phone CHARACTER VARYING(25),
    is_active BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS task_assignments (
    assignment_id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL,
    staff_id INTEGER NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP WITH TIME ZONE,
    assignment_status CHARACTER VARYING(50) DEFAULT 'Assigned'::character varying,
    reassigned_reason TEXT
);

CREATE TABLE IF NOT EXISTS task_status_history (
    history_id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL,
    previous_status CHARACTER VARYING(50),
    new_status CHARACTER VARYING(50) NOT NULL,
    changed_by_user_id INTEGER,
    change_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    note TEXT
);

CREATE TABLE IF NOT EXISTS task_types (
    task_type_id SERIAL PRIMARY KEY,
    type_name CHARACTER VARYING(100) NOT NULL,
    description TEXT DEFAULT ''::text,
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS tasks (
    task_id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    task_type_id INTEGER,
    title CHARACTER VARYING(150) NOT NULL,
    description TEXT,
    is_urgent BOOLEAN DEFAULT false,
    status CHARACTER VARYING(50) DEFAULT 'Not Started'::character varying,
    deadline TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    priority task_priority_enum NOT NULL DEFAULT 'Medium'::task_priority_enum
);

CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL,
    user_name CHARACTER VARYING(100) NOT NULL,
    user_email CHARACTER VARYING(120) NOT NULL,
    password_hash CHARACTER VARYING(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    phone CHARACTER VARYING(25)
);

