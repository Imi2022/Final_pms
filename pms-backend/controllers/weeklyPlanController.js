const WeeklyPlan = require("../models/weeklyPlanModel");

// ===========================
// GET ALL WEEKLY PLANS
// ===========================
const getAllWeeklyPlans = async (req, res) => {
  try {
    const plans = await WeeklyPlan.getAllWeeklyPlans();
    res.status(200).json(plans);
  } catch (err) {
    console.error("Failed to fetch weekly plans:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ===========================
// GET WEEKLY PLAN BY ID
// ===========================
const getWeeklyPlanById = async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "Weekly plan ID is required" });

  try {
    const plan = await WeeklyPlan.getWeeklyPlanById(id);
    if (!plan) return res.status(404).json({ message: "Weekly plan not found" });

    res.status(200).json(plan);
  } catch (err) {
    console.error(`Failed to fetch weekly plan with ID ${id}:`, err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ===========================
// CREATE WEEKLY PLAN
// ===========================
const createWeeklyPlan = async (req, res) => {
  const { project_id, task_id, notes, hours, week } = req.body;

  // Validate required fields
  if (!project_id || !task_id || !hours || week === undefined) {
    return res.status(400).json({
      message: "Project ID, Task ID, Week, and Hours are required",
    });
  }

  try {
    const newPlan = await WeeklyPlan.createWeeklyPlan({ project_id, task_id, notes, hours, week });
    res.status(201).json(newPlan);
  } catch (err) {
    console.error("Failed to create weekly plan:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ===========================
// UPDATE WEEKLY PLAN
// ===========================
const updateWeeklyPlan = async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "Weekly plan ID is required" });

  // Ensure there is at least one field to update
  const { project_id, task_id, notes, hours, week } = req.body;
  if (!project_id && !task_id && !notes && !hours && week === undefined) {
    return res.status(400).json({ message: "At least one field must be provided for update" });
  }

  try {
    const updatedPlan = await WeeklyPlan.updateWeeklyPlan(id, req.body);
    if (!updatedPlan) return res.status(404).json({ message: "Weekly plan not found" });

    res.status(200).json(updatedPlan);
  } catch (err) {
    console.error(`Failed to update weekly plan with ID ${id}:`, err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ===========================
// DELETE WEEKLY PLAN
// ===========================
const deleteWeeklyPlan = async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "Weekly plan ID is required" });

  try {
    const deletedPlan = await WeeklyPlan.deleteWeeklyPlan(id);
    if (!deletedPlan) return res.status(404).json({ message: "Weekly plan not found" });

    res.status(200).json({ message: "Weekly plan deleted successfully", deletedPlan });
  } catch (err) {
    console.error(`Failed to delete weekly plan with ID ${id}:`, err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getAllWeeklyPlans,
  getWeeklyPlanById,
  createWeeklyPlan,
  updateWeeklyPlan,
  deleteWeeklyPlan,
};
