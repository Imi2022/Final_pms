const pool = require("../config/db");

// ==========================
// GET all tasks with assigned users
// ==========================
const getTasks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.task_id,
        t.title,
        t.project_id,
        t.activity_id,
        t.status,
        COALESCE(
          json_agg(
            json_build_object(
              'user_id', u.id,
              'name', u.full_name
            )
          ) FILTER (WHERE u.id IS NOT NULL), '[]'
        ) AS assigned_to
      FROM tasks t
      LEFT JOIN task_assignments ta ON t.task_id = ta.task_id
      LEFT JOIN users u ON ta.user_id = u.id
      GROUP BY t.task_id
      ORDER BY t.task_id ASC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching tasks:", err.message);
    res.status(500).json({ error: "Server error while fetching tasks" });
  }
};

// ==========================
// GET tasks by project_id
// ==========================
const getTasksByProjectId = async (req, res) => {
  const { project_id } = req.params;
  try {
    const result = await pool.query(`
      SELECT 
        t.task_id,
        t.title,
        t.project_id,
        t.activity_id,
        t.status,
        COALESCE(
          json_agg(
            json_build_object(
              'user_id', u.id,
              'name', u.full_name
            )
          ) FILTER (WHERE u.id IS NOT NULL), '[]'
        ) AS assigned_to
      FROM tasks t
      LEFT JOIN task_assignments ta ON t.task_id = ta.task_id
      LEFT JOIN users u ON ta.user_id = u.id
      WHERE t.project_id = $1
      GROUP BY t.task_id
      ORDER BY t.task_id ASC
    `, [project_id]);

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching tasks by project:", err.message);
    res.status(500).json({ error: "Server error while fetching tasks by project" });
  }
};

// ==========================
// CREATE a new task
// ==========================
const createTask = async (req, res) => {
  try {
    const { title, project_id, activity_id, status } = req.body;
    if (!title || !project_id || !activity_id) {
      return res.status(400).json({ error: "Title, Project, and Activity are required" });
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, project_id, activity_id, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, project_id, activity_id, status || 'todo']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating task:", err.message);
    res.status(500).json({ error: "Server error while creating task" });
  }
};

// ==========================
// UPDATE task
// ==========================
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, project_id, activity_id, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE tasks
       SET title=$1, project_id=$2, activity_id=$3, status=$4, updated_at=NOW()
       WHERE task_id=$5 RETURNING *`,
      [title, project_id, activity_id, status, id]
    );

    if (!result.rows.length) return res.status(404).json({ error: "Task not found" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating task:", err.message);
    res.status(500).json({ error: "Server error while updating task" });
  }
};

// ==========================
// DELETE task
// ==========================
const deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    // Delete related assignments first
    await pool.query(`DELETE FROM task_assignments WHERE task_id=$1`, [id]);

    const result = await pool.query(`DELETE FROM tasks WHERE task_id=$1 RETURNING *`, [id]);

    if (!result.rows.length) return res.status(404).json({ error: "Task not found" });

    res.json({ message: "Task deleted successfully", task: result.rows[0] });
  } catch (err) {
    console.error("Error deleting task:", err.message);
    res.status(500).json({ error: "Server error while deleting task" });
  }
};

// ==========================
// ASSIGN users to task
// ==========================
const assignUsersToTask = async (req, res) => {
  const { task_id } = req.params;
  const { user_ids } = req.body;

  if (!Array.isArray(user_ids)) {
    return res.status(400).json({ error: "user_ids must be an array" });
  }

  try {
    await pool.query(`DELETE FROM task_assignments WHERE task_id=$1`, [task_id]);

    for (const user_id of user_ids) {
      await pool.query(
        `INSERT INTO task_assignments (task_id, user_id) VALUES ($1, $2)`,
        [task_id, user_id]
      );
    }

    res.json({ message: "Users assigned successfully" });
  } catch (err) {
    console.error("Error assigning users:", err.message);
    res.status(500).json({ error: "Server error while assigning users" });
  }
};

// ==========================
// GET assigned users for task
// ==========================
const getTaskAssignments = async (req, res) => {
  const { task_id } = req.params;
  try {
    const result = await pool.query(`
      SELECT u.id AS user_id, u.full_name AS name
      FROM task_assignments ta
      JOIN users u ON ta.user_id = u.id
      WHERE ta.task_id=$1
    `, [task_id]);

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching task assignments:", err.message);
    res.status(500).json({ error: "Server error while fetching task assignments" });
  }
};

module.exports = {
  getTasks,
  getTasksByProjectId,
  createTask,
  updateTask,
  deleteTask,
  assignUsersToTask,
  getTaskAssignments
};
