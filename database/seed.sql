INSERT INTO users (role_id, user_name, user_email, password_hash, is_active) VALUES
(
    (SELECT role_id FROM roles WHERE role_name = 'Owner'),
    'Test Owner',
    'owner@test.com',
    '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y',
    TRUE
),
(
    (SELECT role_id FROM roles WHERE role_name = 'Manager'),
    'Test Manager',
    'manager@test.com',
    '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y',
    TRUE
),
(
    (SELECT role_id FROM roles WHERE role_name = 'Administrator'),
    'Test Admin',
    'admin@test.com',
    '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y',
    TRUE
),
(
    (SELECT role_id FROM roles WHERE role_name = 'Staff'),
    'Test Staff',
    'staff@test.com',
    '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ11.l2w/oF1/6F/G9o4B2p1P5kH4y',
    TRUE
);

-- 2. Link 'Test Staff' user to the staff table
INSERT INTO staff (user_id, job_role, phone, is_active) VALUES
(
    (SELECT user_id FROM users WHERE user_email = 'staff@test.com'),
    'Retoucher',
    '+94771234567',
    TRUE
);

-- 3. Insert Sample Client (Bride & Groom)
INSERT INTO clients (
    couple_name, phone, email, address, 
    event_type, function_date, session, selected_package, location, additional_details
) VALUES (
    'Inami & Dimuth', '+94 77 123 4567', 'inamid@gmail.com', 
    'Kalubowila, Dehiwala, Colombo 00500, Sri Lanka', 
    'Wedding', '2026-06-12', 'Full Day', 'Gold Package', 'Colombo', 
    'Outdoor photoshoot at garden before reception'
);

-- 4. Insert Sample Project (PROJECT #18)
INSERT INTO projects (client_id, project_code, project_name, event_date, current_stage, deadline) VALUES
(1, 'PROJECT #18', 'Inami & Dimuth Wedding', '2026-06-15', 'Retouching', '2026-08-20');

-- 5. Insert Sample Task
INSERT INTO tasks (project_id, task_type_id, title, description, is_urgent, status, deadline) VALUES
(1, 4, 'Ceremony Retouching', 'Retouch 150 main ceremony images', TRUE, 'In Progress', '2026-08-10 18:00:00+00');

-- 6. Assign Task to Test Staff
INSERT INTO task_assignments (task_id, staff_id, assignment_status) VALUES
(
    1,
    (SELECT staff_id FROM staff WHERE user_id = (SELECT user_id FROM users WHERE user_email = 'staff@test.com')),
    'Assigned'
);