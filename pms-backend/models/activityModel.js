const pool = require('../config/db');

// ===============================
// ACTIVITY MODEL
// ===============================

// ---------- GET all activities ----------
const getAllActivities = async () => {
    const result = await pool.query(`
        SELECT a.*, p.project_title 
        FROM activities a
        JOIN projects p ON a.project_id = p.id
        ORDER BY a.id ASC
    `);
    return result.rows;
};

// ---------- GET activity by ID ----------
const getActivityById = async (id) => {
    const result = await pool.query(`
        SELECT a.*, p.project_title 
        FROM activities a
        JOIN projects p ON a.project_id = p.id
        WHERE a.id = $1
    `, [id]);
    return result.rows[0];
};

// ---------- CREATE new activity ----------
const createActivity = async (project_id, activity_name, start_date, end_date, weight = 1) => {
    const result = await pool.query(`
        INSERT INTO activities (project_id, activity_name, start_date, end_date, weight)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [project_id, activity_name, start_date, end_date, weight]);
    return result.rows[0];
};

// ---------- UPDATE activity ----------
const updateActivity = async (id, activity_name, start_date, end_date, weight) => {
    const result = await pool.query(`
        UPDATE activities
        SET activity_name = $1, start_date = $2, end_date = $3, weight = $4, updated_at = NOW()
        WHERE id = $5
        RETURNING *
    `, [activity_name, start_date, end_date, weight, id]);
    return result.rows[0];
};

// ---------- DELETE activity ----------
const deleteActivity = async (id) => {
    const result = await pool.query(`
        DELETE FROM activities WHERE id = $1 RETURNING *
    `, [id]);
    return result.rows[0];
};

// ---------- GET project completion percentage ----------
const getProjectCompletionPercent = async (project_id) => {
    const result = await pool.query(`
        SELECT 
            SUM(CASE WHEN status = 'completed' THEN COALESCE(weight, 1) ELSE 0 END) AS completed_weight,
            SUM(COALESCE(weight, 1)) AS total_weight
        FROM activities
        WHERE project_id = $1
    `, [project_id]);

    const { completed_weight, total_weight } = result.rows[0];
    if (!total_weight || total_weight == 0) return 0;
    return Math.round((completed_weight / total_weight) * 100);
};

module.exports = {
    getAllActivities,
    getActivityById,
    createActivity,
    updateActivity,
    deleteActivity,
    getProjectCompletionPercent
};
