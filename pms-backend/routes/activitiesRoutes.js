// routes/activitiesRoutes.js
const express = require('express');
const router = express.Router();
const {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity
} = require('../controllers/activitiesController');

// Optional: auth middleware
const { authenticate } = require('../middleware/authMiddleware');

// -----------------------------
// ROUTES
// -----------------------------

// GET all activities (public or protected)
router.get('/', getActivities);

// CREATE new activity (protected)
router.post('/',  createActivity);

// UPDATE activity by ID (protected)
router.put('/:activity_id', updateActivity);

// DELETE activity by ID (protected)
router.delete('/:activity_id',  deleteActivity);

module.exports = router;
