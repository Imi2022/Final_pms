const pool = require('../config/db');

// ===============================
// MATERIAL MODEL
// ===============================

// ---------- GET all materials ----------
const getAllMaterials = async() => {
    const result = await pool.query(`
        SELECT m.*, a.activity_name 
        FROM materials m
        JOIN activities a ON m.activity_id = a.id
        ORDER BY m.id ASC
    `);
    return result.rows;
};

// ---------- GET materials by activity ----------
const getMaterialsByActivity = async(activity_id) => {
    const result = await pool.query(`
        SELECT * FROM materials WHERE activity_id = $1
    `, [activity_id]);
    return result.rows;
};

// ---------- CREATE material ----------
const createMaterial = async(activity_id, resource_name, amount, specification, price) => {
    const result = await pool.query(`
        INSERT INTO materials (activity_id, resource_name, amount, specification, price)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [activity_id, resource_name, amount, specification, price]);
    return result.rows[0];
};

// ---------- UPDATE material ----------
const updateMaterial = async(id, resource_name, amount, specification, price) => {
    const result = await pool.query(`
        UPDATE materials
        SET resource_name = $1, amount = $2, specification = $3, price = $4, updated_at = NOW()
        WHERE id = $5
        RETURNING *
    `, [resource_name, amount, specification, price, id]);
    return result.rows[0];
};

// ---------- DELETE material ----------
const deleteMaterial = async(id) => {
    const result = await pool.query(`
        DELETE FROM materials WHERE id = $1 RETURNING *
    `, [id]);
    return result.rows[0];
};

module.exports = {
    getAllMaterials,
    getMaterialsByActivity,
    createMaterial,
    updateMaterial,
    deleteMaterial
};