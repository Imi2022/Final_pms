// db/projectUserRoles.js
const pool = require('../config/db');

// Get all roles for a project
const getRolesForProject = async (projectId) => {
  const result = await pool.query(
    `SELECT pur.id, u.full_name AS user_name, r.name AS role_name
     FROM project_user_roles pur
     JOIN users u ON pur.user_id = u.id
     JOIN roles r ON pur.role_id = r.role_id
     WHERE pur.project_id = $1`,
    [projectId]
  );
  return result.rows;
};

// Assign a role to a user in a project
const assignRoleToUser = async (projectId, userId, roleId) => {
  const result = await pool.query(
    `INSERT INTO project_user_roles (project_id, user_id, role_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (project_id, user_id, role_id) DO NOTHING
     RETURNING *`,
    [projectId, userId, roleId]
  );
  return result.rows[0];
};

// Remove a role from a user in a project
const removeRoleFromUser = async (projectId, userId, roleId) => {
  await pool.query(
    `DELETE FROM project_user_roles
     WHERE project_id = $1 AND user_id = $2 AND role_id = $3`,
    [projectId, userId, roleId]
  );
};

module.exports = {
  getRolesForProject,
  assignRoleToUser,
  removeRoleFromUser,
};
