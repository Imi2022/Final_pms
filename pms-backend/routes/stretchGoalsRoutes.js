// stretchGoalsRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db'); // PostgreSQL pool config

// ==============================
// GET all stretch goals
// ==============================
router.get('/', async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM stretch_goals ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching stretch goals:', err.message);
        res.status(500).json({ error: 'Server error while fetching stretch goals' });
    }
});

// ==============================
// GET stretch goals by project_id
// ==============================
router.get('/project/:projectId', async(req, res) => {
    const { projectId } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM stretch_goals WHERE project_id = $1 ORDER BY id ASC', [projectId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching stretch goals for project:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==============================
// CREATE new stretch goal
// ==============================
router.post('/', async(req, res) => {
    const { project_id, name, icon } = req.body;
    if (!project_id || !name) return res.status(400).json({ error: 'Project ID and name are required' });

    try {
        const result = await pool.query(
            'INSERT INTO stretch_goals (project_id, name, icon) VALUES ($1, $2, $3) RETURNING *', [project_id, name, icon]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating stretch goal:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==============================
// UPDATE stretch goal
// ==============================
router.put('/:id', async(req, res) => {
    const { id } = req.params;
    const { name, icon, status } = req.body;
    try {
        const result = await pool.query(
            'UPDATE stretch_goals SET name = COALESCE($1, name), icon = COALESCE($2, icon), status = COALESCE($3, status), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *', [name, icon, status, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Stretch goal not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating stretch goal:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==============================
// DELETE stretch goal
// ==============================
router.delete('/:id', async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM stretch_goals WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Stretch goal not found' });
        res.json({ message: 'Stretch goal deleted successfully' });
    } catch (err) {
        console.error('Error deleting stretch goal:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;