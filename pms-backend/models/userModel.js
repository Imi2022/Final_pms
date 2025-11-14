const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// Get all users with their roles
const getAllUsers = async () => {
  const result = await pool.query(`
    SELECT u.id, u.full_name, u.email,
           COALESCE(json_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '[]') AS roles,
           u.created_at, u.updated_at
    FROM users u
    LEFT JOIN user_roles ur ON u.id = ur.user_id 
    LEFT JOIN roles r ON ur.role_id = r.role_id
    GROUP BY u.id
    ORDER BY u.id ASC
  `);
  return result.rows;
};

// Create new user
const createUser = async ({ full_name, email, password }) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, full_name, email, created_at, updated_at`,
    [full_name, email, hashedPassword]
  );
  return result.rows[0];
};

// Assign multiple roles to a user
const assignRolesToUser = async (userId, roleIds = []) => {
  for (const roleId of roleIds) {
    await pool.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [userId, roleId]
    );
  }
};

// Update user
const updateUser = async (id, { full_name, email, password }) => {
  const userRes = await pool.query(`SELECT * FROM users WHERE id=$1`, [id]);
  if (!userRes.rows.length) throw new Error("User not found");

  const hashedPassword = password ? await bcrypt.hash(password, 10) : userRes.rows[0].password;

  const result = await pool.query(
    `UPDATE users
     SET full_name=$1, email=$2, password=$3, updated_at=NOW()
     WHERE id=$4
     RETURNING id, full_name, email, updated_at`,
    [full_name, email, hashedPassword, id]
  );
  return result.rows[0];
};

// Delete user
const deleteUser = async (id) => {
  const result = await pool.query(`DELETE FROM users WHERE id=$1 RETURNING id`, [id]);
  return result.rows[0];
};

module.exports = { getAllUsers, createUser, assignRolesToUser, updateUser, deleteUser };
