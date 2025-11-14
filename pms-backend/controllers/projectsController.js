const pool = require("../config/db");

// Helper to format date as YYYY-MM-DD
const formatDate = (date) => (date ? date.toISOString().split("T")[0] : null);

// ===========================
// GET ALL PROJECTS (with true completion %)
// ===========================
const getAllProjects = async (req, res) => {
  try {
    const query = `
      SELECT p.*,
      (
        SELECT 
          CASE WHEN SUM(weight)=0 THEN 0
               ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
          END
        FROM activities
        WHERE project_id = p.project_id
      ) AS completion_percent
      FROM projects p
      ORDER BY p.project_id ASC
    `;

    const result = await pool.query(query);

    const projects = result.rows.map((p) => ({
      ...p,
      completion_percent: parseFloat(p.completion_percent),
      start_date: formatDate(p.start_date),
      end_date: formatDate(p.end_date),
    }));

    res.json({ success: true, data: projects });
  } catch (err) {
    console.error("Error fetching projects:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

// ===========================
// GET PROJECT BY ID (with true completion %)
// ===========================
const getProjectById = async (req, res) => {
  const projectId = parseInt(req.params.id, 10);

  if (isNaN(projectId))
    return res.status(400).json({ success: false, error: "Invalid project ID." });

  try {
    const query = `
      SELECT p.*,
      (
        SELECT 
          CASE WHEN SUM(weight)=0 THEN 0
               ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
          END
        FROM activities
        WHERE project_id = p.project_id
      ) AS completion_percent
      FROM projects p
      WHERE p.project_id = $1
    `;

    const result = await pool.query(query, [projectId]);
    const project = result.rows[0];

    if (!project)
      return res.status(404).json({ success: false, error: "Project not found." });

    res.json({
      success: true,
      data: {
        ...project,
        completion_percent: parseFloat(project.completion_percent),
        start_date: formatDate(project.start_date),
        end_date: formatDate(project.end_date),
      },
    });
  } catch (err) {
    console.error("Error fetching project:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

// ===========================
// CREATE NEW PROJECT
// ===========================
const createProject = async (req, res) => {
  let { title, manager, start_date, end_date, status, created_by } = req.body;

  try {
    if (!title || !manager)
      return res.status(400).json({ success: false, error: "Title and manager are required." });

    const managerInt = parseInt(manager, 10);

    if (isNaN(managerInt))
      return res.status(400).json({ success: false, error: "Manager must be valid ID." });

    const managerCheck = await pool.query("SELECT * FROM users WHERE id = $1", [managerInt]);
    if (!managerCheck.rows[0])
      return res.status(400).json({ success: false, error: "Manager not found." });

    if (created_by) {
      const createdByInt = parseInt(created_by, 10);
      if (!isNaN(createdByInt)) {
        const userCheck = await pool.query("SELECT * FROM users WHERE id = $1", [createdByInt]);
        created_by = userCheck.rows[0] ? createdByInt : null;
      } else created_by = null;
    }

    status = status || "pending";

    const result = await pool.query(
      `INSERT INTO projects 
       (title, manager, start_date, end_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, managerInt, start_date || null, end_date || null, status, created_by]
    );

    const project = result.rows[0];

    // Fetch completion % (should be 0 for new project)
    const completionResult = await pool.query(
      `SELECT CASE WHEN SUM(weight)=0 THEN 0
                   ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
             END AS completion_percent
       FROM activities
       WHERE project_id=$1`,
      [project.project_id]
    );

    res.json({
      success: true,
      data: {
        ...project,
        completion_percent: parseFloat(completionResult.rows[0].completion_percent),
        start_date: formatDate(project.start_date),
        end_date: formatDate(project.end_date),
      },
    });
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

// ===========================
// UPDATE PROJECT (Partial update)
// ===========================
const updateProject = async (req, res) => {
  const projectId = parseInt(req.params.id, 10);

  if (isNaN(projectId))
    return res.status(400).json({ success: false, error: "Invalid project ID." });

  const { title, manager, start_date, end_date, status } = req.body;

  try {
    const fields = [];
    const values = [];
    let i = 1;

    if (title) {
      fields.push(`title = $${i++}`);
      values.push(title);
    }

    if (manager) {
      const managerInt = parseInt(manager, 10);

      if (isNaN(managerInt))
        return res.status(400).json({ success: false, error: "Manager must be valid ID." });

      const managerCheck = await pool.query("SELECT * FROM users WHERE id = $1", [managerInt]);
      if (!managerCheck.rows[0])
        return res.status(400).json({ success: false, error: "Manager not found." });

      fields.push(`manager=$${i++}`);
      values.push(managerInt);
    }

    if (start_date) {
      fields.push(`start_date=$${i++}`);
      values.push(start_date);
    }
    if (end_date) {
      fields.push(`end_date=$${i++}`);
      values.push(end_date);
    }
    if (status) {
      fields.push(`status=$${i++}`);
      values.push(status);
    }

    if (fields.length === 0)
      return res.status(400).json({ success: false, error: "No fields provided for update." });

    values.push(projectId);

    const query = `
      UPDATE projects
      SET ${fields.join(", ")}, updated_at = NOW()
      WHERE project_id = $${i}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (!result.rows[0])
      return res.status(404).json({ success: false, error: "Project not found." });

    const project = result.rows[0];

    // Fetch accurate completion %
    const completionResult = await pool.query(
      `SELECT CASE WHEN SUM(weight)=0 THEN 0
                   ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
             END AS completion_percent
       FROM activities
       WHERE project_id=$1`,
      [projectId]
    );

    res.json({
      success: true,
      data: {
        ...project,
        completion_percent: parseFloat(completionResult.rows[0].completion_percent),
        start_date: formatDate(project.start_date),
        end_date: formatDate(project.end_date),
      },
    });
  } catch (err) {
    console.error("Error updating project:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

// ===========================
// DELETE PROJECT
// ===========================
const deleteProject = async (req, res) => {
  const projectId = parseInt(req.params.id, 10);

  if (isNaN(projectId))
    return res.status(400).json({ success: false, error: "Invalid project ID." });

  try {
    const result = await pool.query(
      "DELETE FROM projects WHERE project_id=$1 RETURNING *",
      [projectId]
    );

    if (!result.rows[0])
      return res.status(404).json({ success: false, error: "Project not found." });

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error("Error deleting project:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

// ===========================
// GET PROJECT COMPLETION %
// ===========================
const getProjectCompletion = async (req, res) => {
  const projectId = parseInt(req.params.id, 10);

  if (isNaN(projectId))
    return res.status(400).json({ success: false, error: "Invalid project ID." });

  try {
    const result = await pool.query(
      `SELECT CASE WHEN SUM(weight)=0 THEN 0
                   ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
             END AS completion_percent
       FROM activities
       WHERE project_id=$1`,
      [projectId]
    );

    res.json({
      success: true,
      completion_percent: parseFloat(result.rows[0].completion_percent),
    });
  } catch (err) {
    console.error("Error fetching project completion:", err);
    res.status(500).json({ success: false, error: "Internal server error." });
  }
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectCompletion,
};
