const pool = require('../config/db');

// ===============================
// HUMAN RESOURCE MODEL
// ===============================

// ---------- GET all human resources ----------
const getAllHumanResources = async () => {
    const result = await pool.query(`
        SELECT hr.*, a.activity_name 
        FROM human_resources hr
        JOIN activities a ON hr.activity_id = a.activity_id
        ORDER BY hr.id ASC
    `);
    return result.rows;
};

// ---------- GET human resources by activity ----------
const getHumanResourcesByActivity = async (activity_id) => {
    const result = await pool.query(`
        SELECT * FROM human_resources WHERE activity_id = $1
    `, [activity_id]);
    return result.rows;
};

// ---------- CREATE human resource ----------
const createHumanResource = async (activity_id, gender, amount, experience, department) => {
    const result = await pool.query(`
        INSERT INTO human_resources (activity_id, gender, amount, experience, department)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [activity_id, gender || null, amount, experience || null, department || null]);
    return result.rows[0];
};

// ---------- UPDATE human resource ----------
const updateHumanResource = async (id, gender, amount, experience, department) => {
    const result = await pool.query(`
        UPDATE human_resources
        SET gender = $1, amount = $2, experience = $3, department = $4, updated_at = NOW()
        WHERE id = $5
        RETURNING *
    `, [gender || null, amount, experience || null, department || null, id]);
    return result.rows[0];
};

// ---------- DELETE human resource ----------
const deleteHumanResource = async (id) => {
    const result = await pool.query(`
        DELETE FROM human_resources WHERE id = $1 RETURNING *
    `, [id]);
    return result.rows[0];
};

module.exports = {
    getAllHumanResources,
    getHumanResourcesByActivity,
    createHumanResource,
    updateHumanResource,
    deleteHumanResource
};
