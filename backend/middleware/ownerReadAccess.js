import pool from '../db.js';
import authorizeRoles from './roleMiddleware.js';

// Use after authenticateToken, exclusively on the selected GET routes.
// Preserve the roles previously authorized by each GET route.
export default function ownerReadAccess(moduleKey, ...existingRoles) {
  const authorizeExistingRoles = authorizeRoles(...existingRoles);

  return async (req, res, next) => {
    if (req.user?.role !== 'Owner') {
      return authorizeExistingRoles(req, res, next);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.status(403).json({ message: 'Owner access is read-only.' });
    }

    try {
      const result = await pool.query(
        `SELECT 1
           FROM users u
           JOIN roles r ON u.role_id = r.role_id
           JOIN role_permissions rp ON r.role_id = rp.role_id
          WHERE u.user_id = $1
            AND u.is_active = TRUE
            AND r.role_name = 'Owner'
            AND rp.module_key = $2
            AND rp.can_view = TRUE`,
        [req.user.user_id, moduleKey]
      );

      if (!result.rowCount) {
        return res.status(403).json({ message: 'You do not have permission.' });
      }
      return next();
    } catch (error) {
      console.error('Owner permission check:', error);
      return res.status(500).json({ message: 'Failed to verify permissions.' });
    }
  };
}
