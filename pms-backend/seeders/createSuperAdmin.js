// seeders/createSuperAdmin.js
const pool = require("../config/db");
const bcrypt = require("bcrypt");

async function createSuperAdmin() {
  try {
    const email = "superadmin@example.com"; // default Super Admin email
    const password = "SuperSecret123";       // default password (change after first login)
    const fullName = "Super Admin";

    // 1️⃣ Check if Super Admin already exists
    const userCheck = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );
    if (userCheck.rows.length) {
      console.log("Super Admin already exists.");
      return;
    }

    // 2️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️⃣ Insert Super Admin user
    const userResult = await pool.query(
      `INSERT INTO users (full_name, email, password) VALUES ($1,$2,$3) RETURNING user_id`,
      [fullName, email, hashedPassword]
    );
    const superAdminId = userResult.rows[0].user_id;

    // 4️⃣ Get Admin role ID
    const roleResult = await pool.query(
      "SELECT role_id FROM roles WHERE role_name='Admin'"
    );
    if (!roleResult.rows.length) throw new Error("Admin role not found.");
    const adminRoleId = roleResult.rows[0].role_id;

    // 5️⃣ Assign Admin role to Super Admin (global)
    await pool.query(
      "INSERT INTO user_roles (user_id, role_id) VALUES ($1,$2)",
      [superAdminId, adminRoleId]
    );

    // 6️⃣ Assign all permissions to Admin role (parallel)
    const permissionResult = await pool.query("SELECT permission_id FROM permissions");
    await Promise.all(
      permissionResult.rows.map((perm) =>
        pool.query(
          "INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
          [adminRoleId, perm.permission_id]
        )
      )
    );
    console.log("✅ Super Admin created successfully with all permissions!");

    // 7️⃣ Assign Super Admin to all existing projects (parallel)
    const projects = await pool.query("SELECT project_id FROM projects");
    await Promise.all(
      projects.rows.map((project) =>
        pool.query(
          "INSERT INTO project_roles (project_id, user_id, role_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
          [project.project_id, superAdminId, adminRoleId]
        )
      )
    );
    console.log("✅ Super Admin assigned to all projects as Admin.");

    // 8️⃣ Assign Super Admin to all activities (parallel)
    const activities = await pool.query("SELECT activity_id FROM activities");
    await Promise.all(
      activities.rows.map((activity) =>
        pool.query(
          "INSERT INTO user_activities (user_id, activity_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
          [superAdminId, activity.activity_id]
        )
      )
    );
    console.log("✅ Super Admin assigned to all activities.");

  } catch (err) {
    console.error("Error creating Super Admin:", err.message);
  }
}

// Run the seeder
createSuperAdmin().then(() => process.exit());
