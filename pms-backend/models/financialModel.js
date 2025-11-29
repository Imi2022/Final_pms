const pool = require("../config/db");

// ==========================
// PAYMENTS
// ==========================
const getAllPayments = async () => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.project_id,
        pr.title AS project_title,

        p.activity_id,
        a.activity_name AS activity_name,

        p.type,
        p.amount,
        p.paid_date,
        p.status
      FROM payments p
      LEFT JOIN projects pr ON p.project_id = pr.project_id
      LEFT JOIN activities a ON p.activity_id = a.activity_id
      ORDER BY p.paid_date DESC
    `);

    return result.rows.map(p => ({
      id: p.id,
      project_id: p.project_id,
      project_title: p.project_title,
      activity_id: p.activity_id,
      activity_name: p.activity_name,
      type: p.type,
      amount: p.amount,
      paid_date: p.paid_date,
      status: p.status
    }));
  } catch (err) {
    console.error("DB error in getAllPayments:", err.message);
    return [];
  }
};

const createPayment = async ({
  project_id,
  activity_id = null,
  type,
  amount,
  paid_date = null,
  status = "Pending"
}) => {
  if (!project_id || !type || !amount) 
    throw new Error("Project ID, type and amount are required");

  try {
    const result = await pool.query(
      `INSERT INTO payments (project_id, activity_id, type, amount, paid_date, status)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [project_id, activity_id, type, amount, paid_date, status]
    );

    return result.rows[0];
  } catch (err) {
    console.error("DB error in createPayment:", err.message);
    throw err;
  }
};

const updatePaymentStatus = async (id, { status, paid_date = null }) => {
  try {
    const result = await pool.query(
      `UPDATE payments 
       SET status=$1, paid_date=$2, updated_at=NOW() 
       WHERE id=$3 
       RETURNING *`,
      [status, paid_date, id]
    );

    return result.rows[0] || null;
  } catch (err) {
    console.error("DB error in updatePaymentStatus:", err.message);
    throw err;
  }
};

// ==========================
// EXPENSES
// ==========================
const getAllExpenses = async () => {
  try {
    const result = await pool.query(`
      SELECT 
        e.expense_id AS id,
        e.project_id,
        pr.title AS project_title,
        e.category,
        e.amount,
        e.expense_date,
        e.notes
      FROM expenses e
      LEFT JOIN projects pr ON e.project_id = pr.project_id
      ORDER BY e.expense_date DESC
    `);

    return result.rows;
  } catch (err) {
    console.error("DB error in getAllExpenses:", err.message);
    return [];
  }
};

const createExpense = async ({
  project_id,
  category,
  amount,
  expense_date = null,
  notes = null
}) => {
  if (!project_id || !amount)
    throw new Error("Project ID and amount are required");

  try {
    const result = await pool.query(
      `INSERT INTO expenses (project_id, category, amount, expense_date, notes)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [project_id, category, amount, expense_date, notes]
    );

    return result.rows[0];
  } catch (err) {
    console.error("DB error in createExpense:", err.message);
    throw err;
  }
};

// ==========================
// PROJECTS
// ==========================
const getProjects = async () => {
  try {
    const result = await pool.query(`
      SELECT project_id, title 
      FROM projects 
      ORDER BY created_at DESC
    `);

    return result.rows;
  } catch (err) {
    console.error("DB error in getProjects:", err.message);
    return [];
  }
};

// ==========================
// PROJECT ACTIVITIES
// ==========================
const getProjectActivities = async (project_id) => {
  if (!project_id) throw new Error("Project ID is required");

  try {
    const result = await pool.query(
      `SELECT activity_id AS id, activity_name
       FROM activities
       WHERE project_id=$1
       ORDER BY activity_name ASC`,
      [project_id]
    );

    return result.rows.map(a => ({
      id: a.id,
      name: a.activity_name
    }));
  } catch (err) {
    console.error(`DB error in getProjectActivities (project_id=${project_id}):`, err.message);
    return [];
  }
};

module.exports = {
  getAllPayments,
  createPayment,
  updatePaymentStatus,
  getAllExpenses,
  createExpense,
  getProjects,
  getProjectActivities
};
