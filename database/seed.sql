-- Beyond Destiny Neon Database Seed Data
-- Generated on 2026-12-06T01:33:56.635Z

-- Data for add_ons
INSERT INTO add_ons (add_on_id, category_id, name, pricing_model, base_price, description, display_order, is_active, created_at) VALUES (1, 1, 'Social  Media Upload', 'On Request', NULL, 'Ig reels or Ig Post Upload', 1, true, '2026-12-05T08:51:14.651Z');

-- Data for clients
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (2, 'Test Bride', 'Test Groom', '0771234567', 'testclient@example.com', 'Kandy', '2026-12-03T17:57:12.782Z', 'Wedding', '2026-11-24T18:30:00.000Z', 'Full Day', 'Basic Package', 'Kandy', 'Updated client details', NULL, NULL);
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (3, 'C', 'A', '0771234567', 'ab@gmail.com', 'No 10, moratumulla south moratuwa', '2026-12-05T08:14:35.492Z', 'Wedding', '2026-12-28T18:30:00.000Z', 'Afternoon', 'Basic Package', 'TBA', NULL, 1, '100000.00');
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (4, 'Parker', 'Peter', '0771234567', 'peterparker@gmail.com', '-', '2026-12-05T19:46:51.579Z', 'Wedding', '2027-02-18T18:30:00.000Z', 'Morning', 'Basic Package', 'TBA', 'Social Media Upload Requested', 1, '100000.00');

-- Data for manager_status_settings
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (1, 'Not Started', '#DC9A36', 'Task has not started', 'not-started', 1, true, '2026-12-04T22:02:22.855Z');
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (2, 'In Progress', '#3971B2', 'Task is being worked on', 'in-progress', 2, true, '2026-12-04T22:02:22.855Z');
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (3, 'Completed', '#76D23D', 'Task has been completed', 'completed', 3, true, '2026-12-04T22:02:22.855Z');

-- Data for package_categories
INSERT INTO package_categories (category_id, name, type_code, description, display_order, is_active, created_at) VALUES (1, 'Wedding Photography', 'WD-A', 'All Wedding Photography Packages will display under here', 1, true, '2026-12-04T22:24:03.670Z');

-- Data for packages
INSERT INTO packages (package_id, category_id, name, event_type, base_price, description, inclusions, is_recommended, display_order, is_active, created_at, items, variants) VALUES (1, 1, 'Basic Package', 'Wedding', '100000.00', NULL, '', true, 1, true, '2026-12-04T22:27:49.764Z', '[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]', '');

-- Data for projects
INSERT INTO projects (project_id, client_id, project_code, project_name, event_date, current_stage, deadline, notes, created_at) VALUES (2, 3, 'P002', 'A & C', '2026-12-28T18:30:00.000Z', 'Filtering', '2026-12-25T18:30:00.000Z', NULL, '2026-12-05T08:29:11.015Z');
INSERT INTO projects (project_id, client_id, project_code, project_name, event_date, current_stage, deadline, notes, created_at) VALUES (3, 4, 'P003', 'Peter & Parker', '2027-02-18T18:30:00.000Z', 'Selecting', '2027-04-09T18:30:00.000Z', NULL, '2026-12-05T19:48:06.315Z');

-- Data for role_permissions
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'clients', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'projects', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'staff', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'feedback', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'deliverables', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'users', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'roles', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'settings', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'dashboard', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'clients', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'projects', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'tasks', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'staff', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'feedback', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'deliverables', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'settings', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'dashboard', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'profile', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (4, 'tasks', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'profile', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'roles', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'dashboard', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'clients', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'projects', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'tasks', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'staff', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'feedback', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'deliverables', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'users', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'roles', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'settings', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (2, 'profile', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (3, 'users', true, true);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'dashboard', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'tasks', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'staff', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'feedback', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'deliverables', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'users', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'roles', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'settings', false, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'clients', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'projects', true, false);
INSERT INTO role_permissions (role_id, module_key, can_view, can_edit) VALUES (1, 'profile', true, false);

-- Data for roles
INSERT INTO roles (role_id, role_name, summary, description) VALUES (4, 'Staff', 'Standard contributor access for daily task execution.', 'Views assigned tasks and updates task progress within the assigned workflow.');
INSERT INTO roles (role_id, role_name, summary, description) VALUES (3, 'Administrator', 'System administration and user management.', 'Manages user accounts, system roles and access permissions.');
INSERT INTO roles (role_id, role_name, summary, description) VALUES (1, 'Owner', 'Executive management and organizational oversight.', 'Monitors company operations, business performance and organizational activities.');
INSERT INTO roles (role_id, role_name, summary, description) VALUES (2, 'Manager', 'Operational management and workflow access.', 'Manages clients, projects, staff, task assignments and operational workflows.');

-- Data for staff
INSERT INTO staff (staff_id, user_id, job_role, phone, is_active) VALUES (4, 9, 'Filter', '0770000000', true);

-- Data for task_assignments
INSERT INTO task_assignments (assignment_id, task_id, staff_id, start_date, end_date, assignment_status, reassigned_reason) VALUES (3, 3, 4, '2026-12-05T17:17:45.968Z', NULL, 'Assigned', NULL);
INSERT INTO task_assignments (assignment_id, task_id, staff_id, start_date, end_date, assignment_status, reassigned_reason) VALUES (4, 4, 4, '2026-12-05T19:48:06.315Z', NULL, 'Assigned', NULL);

-- Data for task_status_history
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (2, 3, NULL, 'Not Started', 6, '2026-12-05T17:17:45.968Z', 'Task created and assigned by Manager.');
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (3, 3, 'Not Started', 'In Progress', 9, '2026-12-05T17:22:08.094Z', 'Task status updated by Staff.');
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (4, 3, 'In Progress', 'Completed', 9, '2026-12-05T17:22:16.418Z', 'Task status updated by Staff.');
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (5, 4, NULL, 'Not Started', 6, '2026-12-05T19:48:06.315Z', 'Task created and assigned by Manager.');
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (6, 4, 'Not Started', 'In Progress', 9, '2026-12-05T20:18:50.871Z', 'Task status updated by Staff.');
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (7, 4, 'In Progress', 'Completed', 9, '2026-12-05T20:18:58.184Z', 'Task status updated by Staff.');

-- Data for task_types
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (1, 'Photo Filtering', 'Filter', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (2, 'Photo Selection', 'Selection', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (3, 'Editing', 'Photo Edit', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (4, 'Retouching', 'Retouch', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (5, 'Album Designing', 'Album Layout Design', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (6, 'Full Video Editing', 'Full Video', true);
INSERT INTO task_types (task_type_id, type_name, description, is_active) VALUES (7, 'Trailer Editing', 'Trailer Video', true);

-- Data for tasks
INSERT INTO tasks (task_id, project_id, task_type_id, title, description, is_urgent, status, deadline, created_at, priority) VALUES (3, 2, 1, 'Photo Filtering', NULL, false, 'Completed', '2026-12-26T18:29:59.000Z', '2026-12-05T17:17:45.968Z', 'Medium');
INSERT INTO tasks (task_id, project_id, task_type_id, title, description, is_urgent, status, deadline, created_at, priority) VALUES (4, 3, 1, 'Photo Filtering', NULL, false, 'Completed', '2027-04-10T18:29:59.000Z', '2026-12-05T19:48:06.315Z', 'Medium');

-- Data for users
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (1, 1, 'Mahesh Kaushalya', 'owner@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (2, 2, 'Saman Kumara', 'manager@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (5, 1, 'Test Owner', 'owner@test.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y', '2026-11-16T18:20:44.874Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (7, 3, 'Test Admin', 'admin@test.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y', '2026-11-16T18:20:44.874Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (6, 2, 'Test Manager', 'manager@test.com', '$2b$10$RNL3n7JQ4tQ.sys3XAsC9.laqQogWL/d12mi9JFT8l0Nb2LYDess2', '2026-11-16T18:20:44.874Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (10, 3, 'System Administrator', 'admin@beyonddestiny.test', '$2a$10$dFItDmNuu4BzbTRZpkUTbebROZHbTfplEwymq.SeCehc705r8T1AG', '2026-12-05T20:46:42.135Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (9, 4, 'Test Filter Staff', 'filter@test.com', '$2a$10$8.JmNRJL/JxJ5/VClR2yd.MM/2uzHpDHcosz/MaCDiBLPNjIbTwCu', '2026-12-05T16:38:30.876Z', true, '0770000000');
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (11, 1, 'System Owner', 'owner@beyonddestiny.test', '$2a$10$D5H9Lhlc./bhzBvmYfKIoOHdg7wpaByheDmVZFRM/OGtzAmccBMMC', '2026-12-05T22:04:03.507Z', true, NULL);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (12, 4, 'Test Selector Staff', 'selector@test.com', '$2b$10$Dy2HqcAw0qtDUqSvfh6jyO6xX5fCWQggngU2J06jL39aGoJihTv2y', '2026-12-06T01:26:10.817Z', true, '0770000001');
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (13, 4, 'Test Editor Staff', 'editor@test.com', '$2b$10$Dy2HqcAw0qtDUqSvfh6jyO6xX5fCWQggngU2J06jL39aGoJihTv2y', '2026-12-06T01:26:10.817Z', true, '0770000002');
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (14, 4, 'Test Retoucher Staff', 'retoucher@test.com', '$2b$10$Dy2HqcAw0qtDUqSvfh6jyO6xX5fCWQggngU2J06jL39aGoJihTv2y', '2026-12-06T01:26:10.817Z', true, '0770000003');
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (15, 4, 'Test Album Designer Staff', 'designer@test.com', '$2b$10$Dy2HqcAw0qtDUqSvfh6jyO6xX5fCWQggngU2J06jL39aGoJihTv2y', '2026-12-06T01:26:10.817Z', true, '0770000004');
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active, phone) VALUES (16, 4, 'Test Video Editor Staff', 'video@test.com', '$2b$10$Dy2HqcAw0qtDUqSvfh6jyO6xX5fCWQggngU2J06jL39aGoJihTv2y', '2026-12-06T01:26:10.817Z', true, '0770000005');

