// controllers/userController.js
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// Add a new user
const addUser = async (req, res) => {
  const { full_name, email, password, roleIds } = req.body;

  if (!full_name || !email || !password || !Array.isArray(roleIds) || roleIds.length === 0) {
    return res.status(400).json({ success: false, error: "All fields including roleIds are required" });
  }

  try {
    // Check if email exists
    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start transaction
    await pool.query('BEGIN');

    // Insert user
    const { rows } = await pool.query(
      'INSERT INTO users (full_name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [full_name, email, hashedPassword]
    );
    const newUser = rows[0];

    // Assign roles
    for (const roleId of roleIds) {
      await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [newUser.id, roleId]);
    }

    await pool.query('COMMIT');
    res.status(201).json({ success: true, data: newUser });
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error("Add User Error:", err);
    res.status(500).json({ success: false, error: 'Internal server error', details: err.message });
  }
};

// Update an existing user
const updateUser = async (req, res) => {
  const { userId } = req.params;
  const { full_name, email, password, roleIds } = req.body;

  if (!userId || !full_name || !email || !Array.isArray(roleIds) || roleIds.length === 0) {
    return res.status(400).json({ success: false, error: "userId, full_name, email, and roleIds are required" });
  }

  try {
    // Start transaction
    await pool.query('BEGIN');

    // Build update query
    let query = 'UPDATE users SET full_name=$1, email=$2';
    const params = [full_name, email];

    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ', password=$3';
      params.push(hashedPassword);
    }

    query += ' WHERE id=$' + (params.length + 1) + ' RETURNING *';
    params.push(userId);

    const { rows } = await pool.query(query, params);
    const updatedUser = rows[0];

    if (!updatedUser) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Update roles: delete old roles first
    await pool.query('DELETE FROM user_roles WHERE user_id=$1', [userId]);
    for (const roleId of roleIds) {
      await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userId, roleId]);
    }

    await pool.query('COMMIT');
    res.json({ success: true, data: updatedUser });
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error("Update User Error:", err);
    res.status(500).json({ success: false, error: 'Internal server error', details: err.message });
  }
};

module.exports = {
  addUser,
  updateUser
};
