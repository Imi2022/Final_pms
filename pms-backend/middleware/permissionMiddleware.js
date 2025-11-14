const pool = require("../config/db");

const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id; // must be set from auth middleware

      // Get all user roles
      const rolesResult = await pool.query(
        "SELECT role_id FROM user_roles WHERE user_id = $1",
        [userId]
      );

      if (rolesResult.rows.length === 0) {
        return res.status(403).json({ message: "No role assigned" });
      }

      // Check if any role has the required permission
      const roleIds = rolesResult.rows.map(r => r.role_id);
      const permResult = await pool.query(
        `SELECT COUNT(*) FROM role_permissions rp
         JOIN permissions p ON rp.permission_id = p.id
         WHERE rp.role_id = ANY($1::int[]) AND p.name = $2`,
        [roleIds, permissionName]
      );

      if (permResult.rows[0].count > 0) {
        next(); // ✅ allowed
      } else {
        return res.status(403).json({ message: "Permission denied" });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  };
};

module.exports = checkPermission;
