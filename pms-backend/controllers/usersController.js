const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// Helper: get roles as array of objects
const getRolesByUserId = async (userId) => {
  const res = await pool.query(
    `SELECT r.role_id, r.name 
     FROM roles r
     JOIN user_roles ur ON r.role_id = ur.role_id
     WHERE ur.user_id = $1`,
    [userId]
  );
  return res.rows; // returns array of {role_id, name}
};

// GET all users
const fetchUsers = async (req, res) => {
  try {
    const usersRes = await pool.query("SELECT * FROM users ORDER BY id ASC");
    const users = usersRes.rows;

    for (let user of users) {
      user.roles = await getRolesByUserId(user.id);
    }

    res.json({ success: true, data: users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error fetching users" });
  }
};

// CREATE user
const addUser = async (req, res) => {
  try {
    const { full_name, email, password = "", roleIds = [] } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, error: "Full name, email, and password are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password) VALUES ($1, $2, $3) RETURNING *`,
      [full_name, email, hashedPassword]
    );

    const userId = result.rows[0].id;

    // Assign roles
    if (Array.isArray(roleIds) && roleIds.length) {
      for (const roleId of roleIds) {
        await pool.query(`INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`, [userId, roleId]);
      }
    }

    const roles = await getRolesByUserId(userId);

    res.status(201).json({ success: true, data: { ...result.rows[0], roles } });

  } catch (err) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(400).json({ success: false, error: "Email already exists" });
    }
    res.status(500).json({ success: false, error: "Server error creating user" });
  }
};

// UPDATE user
const editUser = async (req, res) => {
  const { id } = req.params;
  const { full_name, email, password, roleIds = [] } = req.body;

  try {
    const userRes = await pool.query(`SELECT * FROM users WHERE id=$1`, [id]);
    if (!userRes.rows.length) return res.status(404).json({ success: false, error: "User not found" });

    const hashedPassword = password ? await bcrypt.hash(password, 10) : userRes.rows[0].password;

    await pool.query(
      `UPDATE users SET full_name=$1, email=$2, password=$3, updated_at=NOW() WHERE id=$4`,
      [full_name, email, hashedPassword, id]
    );

    // Reset roles
    await pool.query(`DELETE FROM user_roles WHERE user_id=$1`, [id]);
    if (Array.isArray(roleIds) && roleIds.length) {
      for (const roleId of roleIds) {
        await pool.query(`INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`, [id, roleId]);
      }
    }

    const roles = await getRolesByUserId(id);
    res.json({ success: true, data: { ...userRes.rows[0], full_name, email, roles } });

  } catch (err) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(400).json({ success: false, error: "Email already exists" });
    }
    res.status(500).json({ success: false, error: "Server error updating user" });
  }
};

// DELETE user
const removeUser = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM users WHERE id=$1`, [id]);
    res.json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error deleting user" });
  }
};

module.exports = { fetchUsers, addUser, editUser, removeUser };
