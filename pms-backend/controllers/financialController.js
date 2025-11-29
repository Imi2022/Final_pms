const FinancialModel = require("../models/financialModel");

// ==========================
// PAYMENTS
// ==========================
const getPayments = async (req, res) => {
  try {
    const payments = await FinancialModel.getAllPayments();
    res.json(payments);
  } catch (err) {
    console.error("Error fetching payments:", err.message);
    res.status(500).json({ error: "Server error while fetching payments" });
  }
};

const addPayment = async (req, res) => {
  try {
    const payment = await FinancialModel.createPayment(req.body);
    res.status(201).json(payment);
  } catch (err) {
    console.error("Error creating payment:", err.message);
    res.status(400).json({ error: err.message });
  }
};

const updatePayment = async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: "Payment ID is required" });

  try {
    const payment = await FinancialModel.updatePaymentStatus(id, req.body);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(payment);
  } catch (err) {
    console.error(`Error updating payment ${id}:`, err.message);
    res.status(500).json({ error: "Server error while updating payment" });
  }
};

// ==========================
// EXPENSES
// ==========================
const getExpenses = async (req, res) => {
  try {
    const expenses = await FinancialModel.getAllExpenses();
    res.json(expenses);
  } catch (err) {
    console.error("Error fetching expenses:", err.message);
    res.status(500).json({ error: "Server error while fetching expenses" });
  }
};

const addExpense = async (req, res) => {
  try {
    const expense = await FinancialModel.createExpense(req.body);
    res.status(201).json(expense);
  } catch (err) {
    console.error("Error creating expense:", err.message);
    res.status(400).json({ error: err.message });
  }
};

// ==========================
// PROJECTS & ACTIVITIES
// ==========================
const getProjects = async (req, res) => {
  try {
    const projects = await FinancialModel.getProjects();
    res.json(projects);
  } catch (err) {
    console.error("Error fetching projects:", err.message);
    res.status(500).json({ error: "Server error while fetching projects" });
  }
};

const getProjectActivities = async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: "Project ID is required" });

  try {
    const activities = await FinancialModel.getProjectActivities(id);
    res.json(activities);
  } catch (err) {
    console.error(`Error fetching activities for project ${id}:`, err.message);
    res.status(500).json({ error: "Server error while fetching activities" });
  }
};

module.exports = {
  getPayments,
  addPayment,
  updatePayment,
  getExpenses,
  addExpense,
  getProjects,
  getProjectActivities
};
