-- Optional: run only if the Owner permissions have not already been configured.
BEGIN;

UPDATE role_permissions rp
SET can_view = rp.module_key IN ('clients', 'projects', 'profile'),
    can_edit = FALSE
FROM roles r
WHERE r.role_id = rp.role_id
  AND r.role_name = 'Owner';

INSERT INTO role_permissions (role_id, module_key, can_view, can_edit)
SELECT r.role_id, m.module_key, TRUE, FALSE
FROM roles r
CROSS JOIN (VALUES ('clients'), ('projects'), ('profile')) AS m(module_key)
WHERE r.role_name = 'Owner'
ON CONFLICT (role_id, module_key)
DO UPDATE SET can_view = TRUE, can_edit = FALSE;

COMMIT;

SELECT r.role_name, rp.module_key, rp.can_view, rp.can_edit
FROM role_permissions rp
JOIN roles r ON r.role_id = rp.role_id
WHERE r.role_name = 'Owner'
ORDER BY rp.module_key;
