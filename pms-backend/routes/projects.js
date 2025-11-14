const express = require("express");
const router = express.Router();

const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectCompletion,   // <-- NEW
} = require("../controllers/projectsController");

// MAIN PROJECT ROUTES
router.get("/", getAllProjects);
router.get("/:id", getProjectById);
router.post("/", createProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

// PROJECT COMPLETION (Weighted %)
router.get("/:id/completion", getProjectCompletion);  // <-- NEW ENDPOINT

module.exports = router;
