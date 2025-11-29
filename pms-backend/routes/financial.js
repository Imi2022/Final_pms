// routes/financialRoutes.js
const express = require("express");
const router = express.Router();
const {
  getPayments,
  addPayment,
  updatePayment,
  getExpenses,
  addExpense,
  getProjects,
  getProjectActivities,
} = require("../controllers/financialController");

// ==========================
// Payments
// ==========================
router.get("/payments", getPayments);
router.post("/payments", addPayment);
router.put("/payments/:id", updatePayment);

// ==========================
// Expenses
// ==========================
router.get("/expenses", getExpenses);
router.post("/expenses", addExpense);

// ==========================
// Projects & Activities
// ==========================
router.get("/projects", getProjects);
router.get("/projects/:id/activities", getProjectActivities);

module.exports = router;
