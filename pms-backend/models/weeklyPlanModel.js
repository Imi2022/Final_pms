const pool = require("../config/db");

// ===========================
// GET ALL WEEKLY PLANS
// ===========================
const getAllWeeklyPlans = async () => {
  const query = `
    SELECT 
      wp.id,
      wp.project_id,
      wp.task_id,
      wp.week,
      wp.notes,
      wp.hours,
      wp.created_at,
      wp.updated_at,
      COALESCE(p.title, '') AS project_title,
      COALESCE(t.title, '') AS task_title
    FROM weekly_plans wp
    LEFT JOIN projects p ON wp.project_id = p.project_id
    LEFT JOIN tasks t ON wp.task_id = t.task_id
    ORDER BY wp.week ASC
            
  `;

  try {
    const result = await pool.query(query);
    return result.rows || [];
  } catch (err) {
    console.error("Database error in getAllWeeklyPlans:", err);
    throw err;
  }
};

// ===========================
// GET WEEKLY PLAN BY ID
// ===========================
const getWeeklyPlanById = async (id) => {
  const query = `
    SELECT 
      wp.id,
      wp.project_id,
      wp.task_id,
     
      wp.week,
      wp.notes,
      wp.hours,
      wp.created_at,
      wp.updated_at,
      COALESCE(p.title, '') AS project_title,
      COALESCE(t.title, '') AS task_title
    FROM weekly_plans wp
    LEFT JOIN projects p ON wp.project_id = p.project_id
    LEFT JOIN tasks t ON wp.task_id = t.task_id
    WHERE wp.id = $1
  `;
  try {
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  } catch (err) {
    console.error(`Database error in getWeeklyPlanById (ID: ${id}):`, err);
    throw err;
  }
};

// ===========================
// CREATE WEEKLY PLAN
// ===========================
const createWeeklyPlan = async ({ project_id, task_id, notes, hours, week }) => {
  const query = `
    INSERT INTO weekly_plans (project_id, task_id, notes, hours, week)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;

  try {
    const result = await pool.query(query, [project_id, task_id, notes, hours, week]);
    return result.rows[0];
  } catch (err) {
    console.error("Database error in createWeeklyPlan:", err);
    throw err;
  }
};

// ===========================
// UPDATE WEEKLY PLAN
// ===========================
const updateWeeklyPlan = async (id, fieldsObj) => {
  const keys = Object.keys(fieldsObj).filter(key => fieldsObj[key] !== undefined);

  if (!keys.length) return null;

  const setClause = keys.map((key, index) => `${key}=$${index + 1}`).join(", ");
  const values = keys.map(key => fieldsObj[key]);

  const query = `
    UPDATE weekly_plans
    SET ${setClause}, updated_at=NOW()
    WHERE id=$${keys.length + 1}
    RETURNING *
  `;

  try {
    const result = await pool.query(query, [...values, id]);
    return result.rows[0] || null;
  } catch (err) {
    console.error(`Database error in updateWeeklyPlan (ID: ${id}):`, err);
    throw err;
  }
};

// ===========================
// DELETE WEEKLY PLAN
// ===========================
const deleteWeeklyPlan = async (id) => {
  const query = `
    DELETE FROM weekly_plans
    WHERE id=$1
    RETURNING *
  `;

  try {
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  } catch (err) {
    console.error(`Database error in deleteWeeklyPlan (ID: ${id}):`, err);
    throw err;
  }
};

module.exports = {
  getAllWeeklyPlans,
  getWeeklyPlanById,
  createWeeklyPlan,
  updateWeeklyPlan,
  deleteWeeklyPlan,
};
