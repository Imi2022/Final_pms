const pool = require("../config/db");

// GET ALL ROLES
const getAllRoles = async () => {
  const result = await pool.query(`
    SELECT r.role_id, r.name,
      json_agg(p.name) AS permissions
    FROM roles r
    LEFT JOIN role_permissions rp ON rp.role_id = r.role_id
    LEFT JOIN permissions p ON p.permission_id = rp.permission_id
    GROUP BY r.role_id
    ORDER BY r.role_id ASC
  `);
  return result.rows;
};

// GET ROLE BY ID
const getRoleById = async (id) => {
  const result = await pool.query(`
    SELECT r.role_id, r.name,
      json_agg(p.name) AS permissions
    FROM roles r
    LEFT JOIN role_permissions rp ON rp.role_id = r.role_id
    LEFT JOIN permissions p ON p.permission_id = rp.permission_id
    WHERE r.role_id = $1
    GROUP BY r.role_id
  `, [id]);
  return result.rows[0];
};

// CREATE ROLE
const createRole = async (name, permissions = []) => {
  const result = await pool.query(
    "INSERT INTO roles (name) VALUES ($1) RETURNING role_id, name",
    [name]
  );
  const role = result.rows[0];

  // Insert permissions
  for (const permName of permissions) {
    const permRes = await pool.query("SELECT permission_id FROM permissions WHERE name=$1", [permName]);
    if (permRes.rows[0]) {
      await pool.query(
        "INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)",
        [role.role_id, permRes.rows[0].permission_id]
      );
    }
  }

  return getRoleById(role.role_id);
};

// UPDATE ROLE
const updateRole = async (role_id, name, permissions = []) => {
  await pool.query("UPDATE roles SET name=$1 WHERE role_id=$2", [name, role_id]);
  await pool.query("DELETE FROM role_permissions WHERE role_id=$1", [role_id]);

  for (const permName of permissions) {
    const permRes = await pool.query("SELECT permission_id FROM permissions WHERE name=$1", [permName]);
    if (permRes.rows[0]) {
      await pool.query("INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)", [role_id, permRes.rows[0].permission_id]);
    }
  }

  return getRoleById(role_id);
};

// DELETE ROLE
const deleteRole = async (role_id) => {
  await pool.query("DELETE FROM role_permissions WHERE role_id=$1", [role_id]);
  const res = await pool.query("DELETE FROM roles WHERE role_id=$1 RETURNING *", [role_id]);
  return res.rows[0]; // returns deleted role
};

module.exports = { getAllRoles, getRoleById, createRole, updateRole, deleteRole };
