const express = require("express");
const router = express.Router();
const {
    getActivities,
    getActivitiesByProject,
    createActivity,
    updateActivity,
    deleteActivity,
} = require("../controllers/activitiesController");

router.get("/", getActivities);
router.get("/project/:project_id", getActivitiesByProject);
router.post("/", createActivity);
router.put("/:activity_id", updateActivity);
router.delete("/:activity_id", deleteActivity);


module.exports = router;