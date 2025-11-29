const pool = require('../config/db');

// -----------------------------
// GET all activities with project title
// -----------------------------
const getAllActivities = async () => {
    const result = await pool.query(`
        SELECT 
            a.*, 
            p.title AS title
        FROM activities a
        JOIN projects p ON a.project_id = p.project_id
        ORDER BY a.activity_id ASC
    `);
    return result.rows;
};

// -----------------------------
// GET activities by project ID
// -----------------------------
const getActivitiesByProjectId = async (project_id) => {
    const result = await pool.query(`
        SELECT 
            a.*, 
            p.title AS title
        FROM activities a
        JOIN projects p ON a.project_id = p.project_id
        WHERE a.project_id = $1
        ORDER BY a.activity_id ASC
    `, [project_id]);
    return result.rows;
};

// -----------------------------
// GET single activity by ID
// -----------------------------
const getActivityById = async (activity_id) => {
    const result = await pool.query(`
        SELECT 
            a.*, 
            p.title AS title
        FROM activities a
        JOIN projects p ON a.project_id = p.project_id
        WHERE a.activity_id = $1
    `, [activity_id]);
    return result.rows[0];
};

// -----------------------------
// CREATE activity
// -----------------------------
const createActivity = async ({ 
    project_id, 
    activity_name, 
    start_date, 
    end_date, 
    status = "pending", 
    weight = 1 
}) => {
    const result = await pool.query(`
        INSERT INTO activities 
            (project_id, activity_name, start_date, end_date, status, weight)
        VALUES 
            ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `, [project_id, activity_name, start_date, end_date, status, weight]);

    return result.rows[0];
};

// -----------------------------
// UPDATE activity
// -----------------------------
const updateActivity = async (activity_id, { 
    activity_name, 
    start_date, 
    end_date, 
    status, 
    weight 
}) => {
    const result = await pool.query(`
        UPDATE activities
        SET 
            activity_name = $1, 
            start_date = $2, 
            end_date = $3, 
            status = $4, 
            weight = $5,
            updated_at = NOW()
        WHERE activity_id = $6
        RETURNING *
    `, [
        activity_name, 
        start_date, 
        end_date, 
        status, 
        weight, 
        activity_id
    ]);

    return result.rows[0];
};

// -----------------------------
// DELETE activity
// -----------------------------
const deleteActivity = async (activity_id) => {
    const result = await pool.query(`
        DELETE FROM activities 
        WHERE activity_id = $1 
        RETURNING *
    `, [activity_id]);

    return result.rows[0];
};

// -----------------------------
// CALCULATE project completion percentage
// -----------------------------
const calculateProjectCompletion = async (project_id) => {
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
    getActivitiesByProjectId,
    getActivityById,
    createActivity,
    updateActivity,
    deleteActivity,
    calculateProjectCompletion
};
