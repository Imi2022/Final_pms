const pool = require("../config/db");

// ===========================
// GET ALL PROJECTS (Now includes completion %)
// ===========================
const getAllProjects = async (userId) => {
  try {
    let query = `
      SELECT p.*,
      (
        SELECT COALESCE(SUM(weight), 0)
        FROM activities
        WHERE project_id = p.project_id AND status = 'completed'
      ) AS completion_percent
      FROM projects p
    `;

    const params = [];

    if (userId) {
      query += " WHERE p.created_by = $1";
      params.push(parseInt(userId, 10));
    }

    query += " ORDER BY p.project_id ASC";

    const result = await pool.query(query, params);
    return result.rows;
  } catch (err) {
    console.error("Error fetching projects:", err);
    throw err;
  }
};

// ===========================
// GET PROJECT BY ID (Now includes completion %)
// ===========================
const getProjectById = async (id) => {
  const result = await pool.query(
    `
      SELECT p.*,
      (
        SELECT COALESCE(SUM(weight), 0)
        FROM activities
        WHERE project_id = p.project_id AND status = 'completed'
      ) AS completion_percent
      FROM projects p
      WHERE p.project_id = $1
    `,
    [id]
  );

  return result.rows[0];
};

// ===========================
// CREATE PROJECT
// ===========================
const createProject = async ({ title, manager, start_date, end_date, status, created_by }) => {
  const result = await pool.query(
    `INSERT INTO projects (title, manager, start_date, end_date, status, created_by)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [title, parseInt(manager, 10), start_date || null, end_date || null, status || "pending", created_by || null]
  );
  return result.rows[0];
};

// ===========================
// UPDATE PROJECT
// ===========================
const updateProject = async (id, fieldsObj) => {
  const fields = [];
  const values = [];
  let i = 1;

  for (const key in fieldsObj) {
    if (fieldsObj[key] !== undefined) {
      fields.push(`${key}=$${i++}`);
      values.push(fieldsObj[key]);
    }
  }

  if (fields.length === 0) return null;

  values.push(id);

  const query = `
    UPDATE projects
    SET ${fields.join(", ")}, updated_at=NOW()
    WHERE project_id=$${i}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

// ===========================
// DELETE PROJECT
// ===========================
const deleteProject = async (id) => {
  const result = await pool.query(
    "DELETE FROM projects WHERE project_id=$1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

// ===========================
// CALCULATE PROJECT COMPLETION (Weighted)
// ===========================
const calculateProjectCompletion = async (projectId) => {
  try {
    const result = await pool.query(
      `
        SELECT COALESCE(SUM(weight),0) AS completed_percent
        FROM activities
        WHERE project_id = $1 AND status = 'completed'
      `,
      [projectId]
    );
    return parseFloat(result.rows[0].completed_percent);
  } catch (err) {
    console.error("Error calculating project completion:", err);
    return 0;
  }
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  calculateProjectCompletion,
};
