const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1️⃣ Find user
    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ message: "User not found" });

    // 2️⃣ Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    // 3️⃣ Fetch global roles
    const rolesResult = await pool.query(
      `SELECT r.role_id, r.name, r.permissions
       FROM roles r
       JOIN user_roles ur ON ur.role_id = r.role_id
       WHERE ur.user_id = $1`,
      [user.id]
    );

    const roleNames = rolesResult.rows.map(r => r.name);

    // 4️⃣ Fetch global permissions (from JSONB in roles table)
    const permissions = [];
    rolesResult.rows.forEach(r => {
      if (Array.isArray(r.permissions)) {
        permissions.push(...r.permissions);
      }
    });

    // 5️⃣ Fetch project-specific roles (if you have project_user_roles table)
    let project_roles = [];
    try {
      const projectRolesResult = await pool.query(
        `SELECT pr.project_id, pr.title AS project_name,
                r.name AS role_name,
                COALESCE(r.permissions, '[]') AS permissions
         FROM project_user_roles pur
         JOIN projects pr ON pr.project_id = pur.project_id
         JOIN roles r ON r.role_id = pur.role_id
         WHERE pur.user_id = $1`,
        [user.id]
      );

      project_roles = projectRolesResult.rows.map(pr => ({
        project_id: pr.project_id,
        project_name: pr.project_name,
        role_name: pr.role_name,
        permissions: pr.permissions,
      }));
    } catch (err) {
      console.warn("Project roles not found or table missing");
    }

    // 6️⃣ Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "defaultsecretkey",
      { expiresIn: "1d" }
    );

    // 7️⃣ Send response
    res.status(200).json({
      success: true,
      token,
      expires_in: "1d",
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        roles: roleNames,
        permissions,
        project_roles,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: err.message });
  }
};
