const pool = require("../config/db");

// GET all tasks
const getAllTasks = async () => {
  const result = await pool.query(`
    SELECT 
      t.task_id,
      t.project_id,
      t.activity_id,
      t.title,
      t.status,
      t.priority,
      t.weight,
      t.start_date,
      t.end_date,
      t.created_at,
      t.updated_at,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'id', u.id,
            'full_name', u.full_name
          )
        ) FILTER (WHERE u.id IS NOT NULL), '[]'
      ) AS assigned_to
    FROM tasks t
    LEFT JOIN task_assignments ta ON t.task_id = ta.task_id
    LEFT JOIN users u ON ta.user_id = u.id
    GROUP BY t.task_id
    ORDER BY t.task_id ASC
  `);

  return result.rows.map(r => ({
    ...r,
    activity_id: r.activity_id || null
  }));
};

// CREATE a task
const createTask = async ({
  title,
  project_id,
  activity_id,
  status = "pending",
  priority = "medium",
  weight = 0,
  start_date = null,
  end_date = null,
}) => {
  if (!title || !project_id)
    throw new Error("Title and Project ID are required");

  const result = await pool.query(
    `
    INSERT INTO tasks (title, project_id, activity_id, status, priority, weight, start_date, end_date)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING *
    `,
    [title, project_id, activity_id || null, status, priority, weight, start_date, end_date]
  );

  return result.rows[0];
};

// UPDATE a task
const updateTask = async (
  id,
  { title, project_id, activity_id, status, priority, weight, start_date, end_date }
) => {
  const result = await pool.query(
    `
    UPDATE tasks
    SET title = COALESCE($1, title),
        project_id = COALESCE($2, project_id),
        activity_id = COALESCE($3, activity_id),
        status = COALESCE($4, status),
        priority = COALESCE($5, priority),
        weight = COALESCE($6, weight),
        start_date = COALESCE($7, start_date),
        end_date = COALESCE($8, end_date),
        updated_at = NOW()
    WHERE task_id = $9
    RETURNING *
  `,
    [
      title,
      project_id,
      activity_id || null,
      status,
      priority,
      weight,
      start_date,
      end_date,
      id,
    ]
  );

  return result.rows[0];
};

// DELETE a task
const deleteTask = async (id) => {
  const result = await pool.query(
    "DELETE FROM tasks WHERE task_id=$1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

// ASSIGN users
const assignUsersToTask = async (task_id, user_ids = []) => {
  await pool.query("DELETE FROM task_assignments WHERE task_id=$1", [task_id]);

  if (user_ids.length === 0)
    return { message: "No users assigned" };

  const assigns = user_ids.map((u) =>
    pool.query(
      "INSERT INTO task_assignments (task_id, user_id) VALUES ($1, $2)",
      [task_id, u]
    )
  );

  await Promise.all(assigns);

  return { message: "Users assigned successfully" };
};

// GET assigned users
const getTaskAssignments = async (task_id) => {
  const result = await pool.query(
    `
    SELECT u.id, u.full_name, u.email
    FROM task_assignments ta
    JOIN users u ON ta.user_id = u.id
    WHERE ta.task_id = $1
    `,
    [task_id]
  );

  return result.rows;
};

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  assignUsersToTask,
  getTaskAssignments,
};
