-- Beyond Destiny Neon Database Seed Data
-- Generated on 2026-12-05T16:57:23.359Z

-- Data for add_ons
INSERT INTO add_ons (add_on_id, category_id, name, pricing_model, base_price, description, display_order, is_active, created_at) VALUES (1, 1, 'Social  Media Upload', 'On Request', NULL, 'Ig reels or Ig Post Upload', 1, true, '2026-12-05T08:51:14.651Z');

-- Data for clients
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (1, 'Inami Perera', 'Dimuth Fernando', '+94712789870', 'inami@gmail.com', 'Havelock Residence, Colombo 05', '2026-11-11T21:34:17.434Z', 'Wedding', '2026-06-11T18:30:00.000Z', 'Full Day', 'Gold Package', 'Colombo', 'Outdoor photoshoot at garden before reception', NULL, NULL);
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (2, 'Test Bride', 'Test Groom', '0771234567', 'testclient@example.com', 'Kandy', '2026-12-03T17:57:12.782Z', 'Wedding', '2026-11-24T18:30:00.000Z', 'Full Day', 'Basic Package', 'Kandy', 'Updated client details', NULL, NULL);
INSERT INTO clients (client_id, bride_full_name, groom_full_name, primary_contact, email, address, created_at, event_type, function_date, session, selected_package, location, additional_details, package_id, package_price) VALUES (3, 'C', 'A', '0771234567', 'ab@gmail.com', 'No 10, moratumulla south moratuwa', '2026-12-05T08:14:35.492Z', 'Wedding', '2026-12-28T18:30:00.000Z', 'Afternoon', 'Basic Package', 'TBA', NULL, 1, '100000.00');

-- Data for manager_status_settings
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (1, 'Not Started', '#DC9A36', 'Task has not started', 'not-started', 1, true, '2026-12-04T22:02:22.855Z');
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (2, 'In Progress', '#3971B2', 'Task is being worked on', 'in-progress', 2, true, '2026-12-04T22:02:22.855Z');
INSERT INTO manager_status_settings (status_id, name, color, description, default_task_state, display_order, is_active, created_at) VALUES (3, 'Completed', '#76D23D', 'Task has been completed', 'completed', 3, true, '2026-12-04T22:02:22.855Z');

-- Data for package_categories
INSERT INTO package_categories (category_id, name, type_code, description, display_order, is_active, created_at) VALUES (1, 'Wedding Photography', 'WD-A', 'All Wedding Photography Packages will display under here', 1, true, '2026-12-04T22:24:03.670Z');

-- Data for packages
INSERT INTO packages (package_id, category_id, name, event_type, base_price, description, inclusions, is_recommended, display_order, is_active, created_at, items, variants) VALUES (1, 1, 'Basic Package', 'Wedding', '100000.00', NULL, '', true, 1, true, '2026-12-04T22:27:49.764Z', '[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]', '');

-- Data for projects
INSERT INTO projects (project_id, client_id, project_code, project_name, event_date, current_stage, deadline, notes, created_at) VALUES (1, 1, 'PROJECT #18', 'Inami & Dimuth Wedding', '2026-06-14T18:30:00.000Z', 'Retouching', '2026-08-19T18:30:00.000Z', NULL, '2026-11-11T21:34:17.565Z');
INSERT INTO projects (project_id, client_id, project_code, project_name, event_date, current_stage, deadline, notes, created_at) VALUES (2, 3, 'P002', 'A & C', '2026-12-28T18:30:00.000Z', 'Filtering', '2026-12-25T18:30:00.000Z', NULL, '2026-12-05T08:29:11.015Z');

-- Data for roles
INSERT INTO roles (role_id, role_name) VALUES (1, 'Owner');
INSERT INTO roles (role_id, role_name) VALUES (2, 'Manager');
INSERT INTO roles (role_id, role_name) VALUES (3, 'Administrator');
INSERT INTO roles (role_id, role_name) VALUES (4, 'Staff');

-- Data for staff
INSERT INTO staff (staff_id, user_id, job_role, phone, is_active) VALUES (1, 3, 'Retoucher', '+94771112233', true);
INSERT INTO staff (staff_id, user_id, job_role, phone, is_active) VALUES (2, 4, 'Album Designer', '+94774445566', true);
INSERT INTO staff (staff_id, user_id, job_role, phone, is_active) VALUES (3, 8, 'Retoucher', '+94771234567', true);
INSERT INTO staff (staff_id, user_id, job_role, phone, is_active) VALUES (4, 9, 'Filter', '0770000000', true);

-- Data for task_assignments
INSERT INTO task_assignments (assignment_id, task_id, staff_id, start_date, end_date, assignment_status, reassigned_reason) VALUES (1, 1, 1, '2026-11-11T21:34:17.821Z', NULL, 'Assigned', NULL);
INSERT INTO task_assignments (assignment_id, task_id, staff_id, start_date, end_date, assignment_status, reassigned_reason) VALUES (2, 2, 1, '2026-12-05T15:17:24.900Z', NULL, 'Assigned', NULL);

-- Data for task_status_history
INSERT INTO task_status_history (history_id, task_id, previous_status, new_status, changed_by_user_id, change_date, note) VALUES (1, 2, NULL, 'Not Started', 6, '2026-12-05T15:17:24.900Z', 'Task created and assigned by Manager.');

-- Data for task_types
INSERT INTO task_types (task_type_id, type_name) VALUES (1, 'Photo Filtering');
INSERT INTO task_types (task_type_id, type_name) VALUES (2, 'Photo Selection');
INSERT INTO task_types (task_type_id, type_name) VALUES (3, 'Editing');
INSERT INTO task_types (task_type_id, type_name) VALUES (4, 'Retouching');
INSERT INTO task_types (task_type_id, type_name) VALUES (5, 'Album Designing');
INSERT INTO task_types (task_type_id, type_name) VALUES (6, 'Full Video Editing');
INSERT INTO task_types (task_type_id, type_name) VALUES (7, 'Trailer Editing');

-- Data for tasks
INSERT INTO tasks (task_id, project_id, task_type_id, title, description, is_urgent, status, deadline, created_at, priority) VALUES (1, 1, 4, 'Ceremony Retouching', 'Retouch 150 main ceremony images', true, 'In Progress', '2026-08-10T18:00:00.000Z', '2026-11-11T21:34:17.706Z', 'Urgent');
INSERT INTO tasks (task_id, project_id, task_type_id, title, description, is_urgent, status, deadline, created_at, priority) VALUES (2, 2, 1, 'Photo Filtering', NULL, false, 'Not Started', '2026-12-26T18:29:59.000Z', '2026-12-05T15:17:24.900Z', 'High');

-- Data for users
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (1, 1, 'Mahesh Kaushalya', 'owner@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (2, 2, 'Saman Kumara', 'manager@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (3, 4, 'Ananya Pathumi', 'ananya@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (4, 4, 'Kasun Perera', 'kasun@beyonddestiny.com', 'password123', '2026-11-11T21:34:17.181Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (5, 1, 'Test Owner', 'owner@test.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y', '2026-11-16T18:20:44.874Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (7, 3, 'Test Admin', 'admin@test.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y', '2026-11-16T18:20:44.874Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (8, 4, 'Test Staff', 'staff@test.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y', '2026-11-16T18:20:44.874Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (6, 2, 'Test Manager', 'manager@test.com', '$2b$10$RNL3n7JQ4tQ.sys3XAsC9.laqQogWL/d12mi9JFT8l0Nb2LYDess2', '2026-11-16T18:20:44.874Z', true);
INSERT INTO users (user_id, role_id, user_name, user_email, password_hash, created_at, is_active) VALUES (9, 4, 'Test Filter Staff', 'filter@test.com', '$2a$10$8.JmNRJL/JxJ5/VClR2yd.MM/2uzHpDHcosz/MaCDiBLPNjIbTwCu', '2026-12-05T16:38:30.876Z', true);

