const express = require("express");
const router = express.Router();
const {
    getTasks,
    getTasksByProjectId,
    createTask,
    updateTask,
    deleteTask,
    assignUsersToTask,
    getTaskAssignments
} = require("../controllers/tasksController");

// ==========================
// Task CRUD routes
// ==========================
router.get("/", getTasks); // Get all tasks
router.get("/project/:project_id", getTasksByProjectId); // Get tasks by project
router.post("/", createTask); // Create new task
router.put("/:id", updateTask); // Update task
router.delete("/:id", deleteTask); // Delete task

// ==========================
// Task assignment routes
// ==========================
router.post("/:task_id/assign", assignUsersToTask); // Assign users to a task
router.get("/:task_id/assignments", getTaskAssignments); // Get users assigned to a task

module.exports = router;