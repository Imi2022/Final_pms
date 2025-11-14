const pool = require("../config/db");

// Get all roles
const getAllRoles = async () => {
  try {
    const result = await pool.query("SELECT * FROM roles ORDER BY role_id ASC");
    return result.rows.map(r => {
      let perms = [];
      try {
        perms = r.permissions ? JSON.parse(r.permissions) : [];
      } catch (e) {
        console.error("Failed to parse permissions for role", r.role_id, e);
      }
      return { ...r, permissions: perms };
    });
  } catch (err) {
    console.error("getAllRoles error:", err);
    throw err;
  }
};

// Get a single role by ID
const getRoleById = async (id) => {
  try {
    const result = await pool.query("SELECT * FROM roles WHERE role_id = $1", [id]);
    if (!result.rows.length) return null;

    let perms = [];
    try {
      perms = result.rows[0].permissions ? JSON.parse(result.rows[0].permissions) : [];
    } catch (e) {
      console.error("Failed to parse permissions for role", id, e);
    }

    return { ...result.rows[0], permissions: perms };
  } catch (err) {
    console.error("getRoleById error:", err);
    throw err;
  }
};

// Create a new role
const createRole = async (name, permissions = []) => {
  const permissionsJSON = JSON.stringify(permissions);
  const result = await pool.query(
    "INSERT INTO roles (name, permissions) VALUES ($1, $2) RETURNING *",
    [name, permissionsJSON]
  );
  return { ...result.rows[0], permissions };
};

// Update a role
const updateRole = async (id, name, permissions = []) => {
  const permissionsJSON = JSON.stringify(permissions);
  const result = await pool.query(
    "UPDATE roles SET name = $1, permissions = $2, updated_at = NOW() WHERE role_id = $3 RETURNING *",
    [name, permissionsJSON, id]
  );
  if (!result.rows.length) return null;
  return { ...result.rows[0], permissions };
};

// Delete a role
const deleteRole = async (id) => {
  await pool.query("DELETE FROM roles WHERE role_id = $1", [id]);
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole
};
