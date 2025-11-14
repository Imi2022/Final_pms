const pool = require("../config/db");

// Helper: calculate project completion %
const calculateProjectCompletion = async (project_id) => {
    const result = await pool.query(
        `SELECT CASE WHEN SUM(weight)=0 THEN 0
                     ELSE ROUND(SUM(CASE WHEN status='completed' THEN weight ELSE 0 END)*100.0/SUM(weight),2)
               END AS completion_percent
         FROM activities
         WHERE project_id=$1`,
        [project_id]
    );
    return parseFloat(result.rows[0].completion_percent);
};

// ==============================
// GET all activities
// ==============================
const getActivities = async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM activities ORDER BY activity_id ASC`);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching activities:", err.message);
        res.status(500).json({ error: "Server error while fetching activities" });
    }
};

// ==============================
// GET activities by project_id
// ==============================
const getActivitiesByProject = async (req, res) => {
    const { project_id } = req.params;
    try {
        const result = await pool.query(
            `SELECT * FROM activities WHERE project_id = $1 ORDER BY activity_id ASC`,
            [project_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching activities by project:", err.message);
        res.status(500).json({ error: "Server error while fetching project activities" });
    }
};

// ==============================
// CREATE a new activity
// ==============================
const createActivity = async (req, res) => {
    try {
        const { project_id, activity_name, start_date, end_date, status = "pending", weight = 1 } = req.body;

        if (!project_id || !activity_name) {
            return res.status(400).json({ error: "Project ID and activity name are required" });
        }

        const result = await pool.query(
            `INSERT INTO activities (project_id, activity_name, start_date, end_date, status, weight)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [project_id, activity_name, start_date, end_date, status, weight]
        );

        const activity = result.rows[0];
        const completion_percent = await calculateProjectCompletion(project_id);

        res.status(201).json({ activity, completion_percent });
    } catch (err) {
        console.error("Error creating activity:", err.message);
        res.status(500).json({ error: "Server error while creating activity" });
    }
};

// ==============================
// UPDATE an activity
// ==============================
const updateActivity = async (req, res) => {
    const { activity_id } = req.params;
    const { activity_name, start_date, end_date, status, weight } = req.body;

    try {
        const result = await pool.query(
            `UPDATE activities
             SET activity_name=$1, start_date=$2, end_date=$3, status=$4, weight=$5, updated_at=NOW()
             WHERE activity_id=$6
             RETURNING *`,
            [activity_name, start_date, end_date, status, weight, activity_id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Activity not found" });
        }

        const activity = result.rows[0];
        const completion_percent = await calculateProjectCompletion(activity.project_id);

        res.json({ activity, completion_percent });
    } catch (err) {
        console.error("Error updating activity:", err.message);
        res.status(500).json({ error: "Server error while updating activity" });
    }
};

// ==============================
// DELETE an activity
// ==============================
const deleteActivity = async (req, res) => {
    const { activity_id } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM activities WHERE activity_id=$1 RETURNING *`,
            [activity_id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Activity not found" });
        }

        const activity = result.rows[0];
        const completion_percent = await calculateProjectCompletion(activity.project_id);

        res.json({ message: "Activity deleted successfully", activity, completion_percent });
    } catch (err) {
        console.error("Error deleting activity:", err.message);
        res.status(500).json({ error: "Server error while deleting activity" });
    }
};

module.exports = {
    getActivities,
    getActivitiesByProject,
    createActivity,
    updateActivity,
    deleteActivity,
};
