const express = require("express");
const router = express.Router();
const weeklyPlanController = require("../controllers/weeklyPlanController");

router.get("/", weeklyPlanController.getAllWeeklyPlans);
router.get("/:id", weeklyPlanController.getWeeklyPlanById);
router.post("/", weeklyPlanController.createWeeklyPlan);
router.put("/:id", weeklyPlanController.updateWeeklyPlan);
router.delete("/:id", weeklyPlanController.deleteWeeklyPlan);

module.exports = router;
