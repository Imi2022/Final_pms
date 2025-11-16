// middleware/devSuperAdmin.js
const pool = require("../config/db");

const devSuperAdmin = async (req, res, next) => {
  if (process.env.NODE_ENV === "development") {
    const result = await pool.query(
      `SELECT u.user_id, u.full_name, u.email, r.role_name
       FROM users u
       JOIN user_roles ur ON u.user_id = ur.user_id
       JOIN roles r ON ur.role_id = r.role_id
       WHERE r.role_name='Admin'
       LIMIT 1`
    );

    if (result.rows.length) {
      const userRoles = result.rows.map(r => r.role_name);
      req.user = {
        id: result.rows[0].user_id,
        fullName: result.rows[0].full_name,
        email: result.rows[0].email,
        roles: userRoles,
        permissions: ["*"] // full access
      };
    }
  }
  next();
};

module.exports = devSuperAdmin;
