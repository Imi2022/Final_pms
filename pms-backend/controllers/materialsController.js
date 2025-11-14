const pool = require("../config/db");

// ==============================
// GET all materials
// ==============================
const getMaterials = async(req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM materials ORDER BY id ASC`);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching materials:", err.message);
        res.status(500).json({ error: "Server error while fetching materials" });
    }
};

// ==============================
// GET materials by activity
// ==============================
const getMaterialsByActivity = async(req, res) => {
    const { activity_id } = req.params;
    try {
        const result = await pool.query(
            `SELECT * FROM materials WHERE activity_id = $1 ORDER BY id ASC`, [activity_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching materials by activity:", err.message);
        res.status(500).json({ error: "Server error while fetching materials by activity" });
    }
};

// ==============================
// CREATE new material
// ==============================
const createMaterial = async(req, res) => {
    try {
        const { activity_id, resource_name, amount, specification, price } = req.body;

        if (!activity_id || !resource_name || !amount) {
            return res.status(400).json({ error: "Activity ID, resource name, and amount are required" });
        }

        const result = await pool.query(
            `INSERT INTO materials (activity_id, resource_name, amount, specification, price)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`, [activity_id, resource_name, amount, specification || null, price || 0]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Error creating material:", err.message);
        res.status(500).json({ error: "Server error while creating material" });
    }
};

// ==============================
// UPDATE a material
// ==============================
const updateMaterial = async(req, res) => {
    const { id } = req.params;
    const { resource_name, amount, specification, price } = req.body;
    try {
        const result = await pool.query(
            `UPDATE materials
             SET resource_name=$1, amount=$2, specification=$3, price=$4, updated_at=NOW()
             WHERE id=$5 RETURNING *`, [resource_name, amount, specification || null, price || 0, id]
        );
        if (!result.rows.length)
            return res.status(404).json({ error: "Material not found" });
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error updating material:", err.message);
        res.status(500).json({ error: "Server error while updating material" });
    }
};

// ==============================
// DELETE a material
// ==============================
const deleteMaterial = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(`DELETE FROM materials WHERE id=$1 RETURNING *`, [id]);
        if (!result.rows.length)
            return res.status(404).json({ error: "Material not found" });
        res.json({ message: "Material deleted successfully", material: result.rows[0] });
    } catch (err) {
        console.error("Error deleting material:", err.message);
        res.status(500).json({ error: "Server error while deleting material" });
    }
};

module.exports = {
    getMaterials,
    getMaterialsByActivity,
    createMaterial,
    updateMaterial,
    deleteMaterial,
};