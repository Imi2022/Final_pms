const pool = require('../config/db');
const ActivityModel = require('../models/activityModel');

// -----------------------------
// GET all activities
// -----------------------------
const getActivities = async (req, res) => {
    try {
        const activities = await ActivityModel.getAllActivities();
        res.json(activities);
    } catch (err) {
        console.error("Error fetching activities:", err.message);
        res.status(500).json({ error: "Server error while fetching activities" });
    }
};

// -----------------------------
// CREATE activity
// -----------------------------
const createActivity = async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = req.user.id;

    const { project_id, activity_name, start_date, end_date, status = "pending", weight = 1 } = req.body;

    if (!project_id || !activity_name || !start_date || !end_date)
      return res.status(400).json({ error: "All required fields must be filled" });

    // Create activity in DB
    const activity = await ActivityModel.createActivity(
      project_id,
      activity_name,
      start_date,
      end_date,
      status,
      weight
    );

    const completion_percent = await ActivityModel.calculateProjectCompletion(project_id);

    res.status(201).json({ activity, completion_percent });

  } catch (err) {
    console.error("Error creating activity:", err.message);
    res.status(500).json({ error: "Server error while creating activity" });
  }
};


// -----------------------------
// UPDATE activity
// -----------------------------
const updateActivity = async (req, res) => {
    try {
        if (!req.user || !req.user.id) return res.status(401).json({ error: "Unauthorized" });
        const userId = req.user.id;

        const { activity_id } = req.params;
        const { activity_name, start_date, end_date, status, weight } = req.body;

        const activityResult = await pool.query(`
            SELECT a.*, p.manager AS project_manager
            FROM activities a
            JOIN projects p ON a.project_id = p.project_id
            WHERE a.activity_id=$1
        `, [activity_id]);

        if (!activityResult.rows.length) return res.status(404).json({ error: "Activity not found" });

        const activity = activityResult.rows[0];

        const allowedStatus = (userId === activity.project_manager) ? status : activity.status;
        const allowedWeight = (userId === activity.project_manager) ? weight : activity.weight;

        const updatedActivity = await ActivityModel.updateActivity(
            activity_id,
            activity_name || activity.activity_name,
            start_date || activity.start_date,
            end_date || activity.end_date,
            allowedStatus,
            allowedWeight
        );

        const completion_percent = await ActivityModel.calculateProjectCompletion(updatedActivity.project_id);

        res.json({ activity: updatedActivity, completion_percent });
    } catch (err) {
        console.error("Error updating activity:", err.message);
        res.status(500).json({ error: "Server error while updating activity" });
    }
};

// -----------------------------
// DELETE activity
// -----------------------------
const deleteActivity = async (req, res) => {
    try {
        if (!req.user || !req.user.id) return res.status(401).json({ error: "Unauthorized" });
        const { activity_id } = req.params;

        const activity = await ActivityModel.deleteActivity(activity_id);
        if (!activity) return res.status(404).json({ error: "Activity not found" });

        const completion_percent = await ActivityModel.calculateProjectCompletion(activity.project_id);

        res.json({ message: "Activity deleted successfully", activity, completion_percent });
    } catch (err) {
        console.error("Error deleting activity:", err.message);
        res.status(500).json({ error: "Server error while deleting activity" });
    }
};

module.exports = {
    getActivities,
    createActivity,
    updateActivity,
    deleteActivity
};
