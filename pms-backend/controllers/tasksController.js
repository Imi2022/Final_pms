// controllers/tasksController.js
const TaskModel = require("../models/taskModel");

// GET all tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await TaskModel.getAllTasks();
    res.json(tasks);
  } catch (err) {
    console.error("Error fetching tasks:", err.message);
    res.status(500).json({ error: "Server error while fetching tasks" });
  }
};

// GET tasks by project
const getTasksByProjectId = async (req, res) => {
  const { project_id } = req.params;
  if (!project_id)
    return res.status(400).json({ error: "Project ID is required" });

  try {
    const tasks = await TaskModel.getTasksByProjectId(project_id);
    res.json(tasks);
  } catch (err) {
    console.error(`Error fetching tasks for project ${project_id}:`, err.message);
    res.status(500).json({ error: "Server error while fetching tasks by project" });
  }
};

// CREATE a task
const createTask = async (req, res) => {
  console.log("CreateTask body:", req.body);
  try {
    const task = await TaskModel.createTask(req.body);
    res.status(201).json(task);
  } catch (err) {
    console.error("Error creating task:", err.message);
    res.status(400).json({ error: err.message });
  }
};

// UPDATE a task
const updateTask = async (req, res) => {
  const { id } = req.params;
  if (!id)
    return res.status(400).json({ error: "Task ID is required" });

  try {
    const task = await TaskModel.updateTask(id, req.body);
    if (!task)
      return res.status(404).json({ error: "Task not found" });

    res.json(task);
  } catch (err) {
    console.error(`Error updating task ${id}:`, err.message);
    res.status(500).json({ error: "Server error while updating task", details: err.message });
  }
};

// DELETE a task
const deleteTask = async (req, res) => {
  const { id } = req.params;
  if (!id)
    return res.status(400).json({ error: "Task ID is required" });

  try {
    const task = await TaskModel.deleteTask(id);
    if (!task)
      return res.status(404).json({ error: "Task not found" });

    res.json({ message: "Task deleted successfully", task });
  } catch (err) {
    console.error(`Error deleting task ${id}:`, err.message);
    res.status(500).json({ error: "Server error while deleting task", details: err.message });
  }
};

// ASSIGN users
const assignUsersToTask = async (req, res) => {
  const { task_id } = req.params;
  const { user_ids } = req.body;

  if (!task_id)
    return res.status(400).json({ error: "Task ID is required" });

  if (!Array.isArray(user_ids))
    return res.status(400).json({ error: "user_ids must be an array" });

  try {
    const result = await TaskModel.assignUsersToTask(task_id, user_ids);
    res.json(result);
  } catch (err) {
    console.error(`Error assigning users to task ${task_id}:`, err.message);
    res.status(500).json({
      error: "Server error while assigning users",
      details: err.message,
    });
  }
};

// GET users assigned to a task
const getTaskAssignments = async (req, res) => {
  const { task_id } = req.params;
  if (!task_id)
    return res.status(400).json({ error: "Task ID is required" });

  try {
    const assignments = await TaskModel.getTaskAssignments(task_id);
    res.json(assignments);
  } catch (err) {
    console.error(`Error fetching task assignments for ${task_id}:`, err.message);
    res.status(500).json({
      error: "Server error while fetching task assignments",
      details: err.message,
    });
  }
};

module.exports = {
  getTasks,
  getTasksByProjectId,
  createTask,
  updateTask,
  deleteTask,
  assignUsersToTask,
  getTaskAssignments,
};
