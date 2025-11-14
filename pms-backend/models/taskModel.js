const pool = require("../config/db");

// ==========================
// Get all tasks with assigned users
// ==========================
const getAllTasks = async () => {
  const result = await pool.query(`
    SELECT 
      t.task_id,
      t.project_id,
      t.activity_id,
      t.title,
      t.status,
      t.start_date,
      t.end_date,
      t.created_at,
      t.updated_at,
      COALESCE(
        JSON_AGG(JSON_BUILD_OBJECT('user_id', u.id, 'name', u.name))
        FILTER (WHERE u.id IS NOT NULL), '[]'
      ) AS assigned_to
    FROM tasks t
    LEFT JOIN task_assignments ta ON t.task_id = ta.task_id
    LEFT JOIN users u ON ta.user_id = u.id
    GROUP BY t.task_id
    ORDER BY t.task_id ASC
  `);
  return result.rows.map(r => ({
    ...r,
    activity_id: r.activity_id || null, // ensure null if not set
  }));
};

// ==========================
// Get tasks by project_id
// ==========================
const getTasksByProjectId = async (project_id) => {
  const result = await pool.query(`
    SELECT 
      t.task_id,
      t.project_id,
      t.activity_id,
      t.title,
      t.status,
      t.start_date,
      t.end_date,
      t.created_at,
      t.updated_at,
      COALESCE(
        JSON_AGG(JSON_BUILD_OBJECT('user_id', u.id, 'name', u.name))
        FILTER (WHERE u.id IS NOT NULL), '[]'
      ) AS assigned_to
    FROM tasks t
    LEFT JOIN task_assignments ta ON t.task_id = ta.task_id
    LEFT JOIN users u ON ta.user_id = u.id
    WHERE t.project_id = $1
    GROUP BY t.task_id
    ORDER BY t.task_id ASC
  `, [project_id]);
  return result.rows.map(r => ({
    ...r,
    activity_id: r.activity_id || null,
  }));
};

// ==========================
// Create a new task
// ==========================
const createTask = async ({ title, project_id, activity_id, status = 'pending', start_date = null, end_date = null }) => {
  if (!title || !project_id) throw new Error("Title and Project ID are required");
  const result = await pool.query(`
    INSERT INTO tasks (title, project_id, activity_id, status, start_date, end_date)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `, [title, project_id, activity_id || null, status, start_date, end_date]);
  return result.rows[0];
};

// ==========================
// Update a task
// ==========================
const updateTask = async (id, { title, status, start_date, end_date, activity_id }) => {
  const result = await pool.query(`
    UPDATE tasks
    SET title = COALESCE($1, title),
        status = COALESCE($2, status),
        start_date = COALESCE($3, start_date),
        end_date = COALESCE($4, end_date),
        activity_id = COALESCE($5, activity_id),
        updated_at = NOW()
    WHERE task_id = $6
    RETURNING *
  `, [title, status, start_date, end_date, activity_id || null, id]);
  return result.rows[0];
};

// ==========================
// Delete a task
// ==========================
const deleteTask = async (id) => {
  const result = await pool.query(
    "DELETE FROM tasks WHERE task_id = $1 RETURNING *", [id]
  );
  return result.rows[0];
};

// ==========================
// Assign users to a task
// ==========================
const assignUsersToTask = async (task_id, user_ids = []) => {
  await pool.query('DELETE FROM task_assignments WHERE task_id = $1', [task_id]);
  if (user_ids.length === 0) return { message: 'No users assigned, existing assignments removed' };

  const insertPromises = user_ids.map(user_id =>
    pool.query('INSERT INTO task_assignments (task_id, user_id) VALUES ($1, $2)', [task_id, user_id])
  );
  await Promise.all(insertPromises);

  return { message: 'Users assigned successfully' };
};

// ==========================
// Get assigned users for a task
// ==========================
const getTaskAssignments = async (task_id) => {
  const result = await pool.query(`
    SELECT u.id AS user_id, u.name, u.email
    FROM task_assignments ta
    JOIN users u ON ta.user_id = u.id
    WHERE ta.task_id = $1
  `, [task_id]);
  return result.rows;
};

module.exports = {
  getAllTasks,
  getTasksByProjectId,
  createTask,
  updateTask,
  deleteTask,
  assignUsersToTask,
  getTaskAssignments
};
