// controllers/activitiesController.js
const pool = require("../config/db");
const ActivityModel = require("../models/activityModel");

// -----------------------------------------------------
// GET all activities
// -----------------------------------------------------
const getActivities = async (req, res) => {
  try {
    const activities = await ActivityModel.getAllActivities();
    res.json(activities);
  } catch (err) {
    console.error("Error fetching activities:", err);
    res.status(500).json({ error: "Server error while fetching activities" });
  }
};

// -----------------------------------------------------
// GET activities by project
// -----------------------------------------------------
const getActivitiesByProjectId = async (req, res) => {
  const { project_id } = req.params;

  if (!project_id)
    return res.status(400).json({ error: "Project ID is required" });

  try {
    const activities = await ActivityModel.getActivitiesByProjectId(project_id);
    res.json(activities);
  } catch (err) {
    console.error("Error fetching activities by project:", err);
    res.status(500).json({ error: "Server error while fetching activities" });
  }
};

// -----------------------------------------------------
// CREATE activity
// -----------------------------------------------------
const createActivity = async (req, res) => {
  console.log("▶ Incoming Create Activity:", req.body);

  try {
    const {
      project_id,
      activity_name,
      start_date,
      end_date,
      status = "pending",
      weight = 1,
    } = req.body;

    // Validation
    if (!project_id || !activity_name || !start_date || !end_date) {
      return res.status(400).json({
        error: "project_id, activity_name, start_date, and end_date are required",
      });
    }

    // Create activity
    const activity = await ActivityModel.createActivity({
      project_id: Number(project_id),
      activity_name,
      start_date,
      end_date,
      status,
      weight: Number(weight),
    });

    // Calculate updated completion percent
    const completion_percent = await ActivityModel.calculateProjectCompletion(
      project_id
    );

    res.status(201).json({
      success: true,
      data: activity,
      completion_percent,
    });
  } catch (err) {
    console.error("❌ Error creating activity:", err);
    res.status(500).json({
      error: "Server error while creating activity",
      details: err.message,
    });
  }
};

// -----------------------------------------------------
// UPDATE activity
// -----------------------------------------------------
const updateActivity = async (req, res) => {
  const { activity_id } = req.params;

  if (!activity_id)
    return res.status(400).json({ error: "Activity ID is required" });

  try {
    const { activity_name, start_date, end_date, status, weight } = req.body;

    // Get existing activity
    const activityResult = await pool.query(
      `SELECT * FROM activities WHERE activity_id = $1`,
      [activity_id]
    );

    if (!activityResult.rows.length)
      return res.status(404).json({ error: "Activity not found" });

    const activity = activityResult.rows[0];

    const updatedActivity = await ActivityModel.updateActivity(activity_id, {
      activity_name: activity_name || activity.activity_name,
      start_date: start_date || activity.start_date,
      end_date: end_date || activity.end_date,
      status: status || activity.status,
      weight: weight || activity.weight,
    });

    const completion_percent = await ActivityModel.calculateProjectCompletion(
      updatedActivity.project_id
    );

    res.json({
      success: true,
      data: updatedActivity,
      completion_percent,
    });
  } catch (err) {
    console.error("❌ Error updating activity:", err);
    res.status(500).json({
      error: "Server error while updating activity",
      details: err.message,
    });
  }
};

// -----------------------------------------------------
// DELETE activity
// -----------------------------------------------------
const deleteActivity = async (req, res) => {
  const { activity_id } = req.params;

  if (!activity_id)
    return res.status(400).json({ error: "Activity ID is required" });

  try {
    const deleted = await ActivityModel.deleteActivity(activity_id);

    if (!deleted)
      return res.status(404).json({ error: "Activity not found" });

    const completion_percent = await ActivityModel.calculateProjectCompletion(
      deleted.project_id
    );

    res.json({
      success: true,
      message: "Activity deleted successfully",
      data: deleted,
      completion_percent,
    });
  } catch (err) {
    console.error("❌ Error deleting activity:", err);
    res.status(500).json({
      error: "Server error while deleting activity",
      details: err.message,
    });
  }
};

module.exports = {
  getActivities,
  getActivitiesByProjectId,
  createActivity,
  updateActivity,
  deleteActivity,
};
