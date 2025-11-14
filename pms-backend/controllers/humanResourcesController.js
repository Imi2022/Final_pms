const pool = require("../config/db");

// ==============================
// GET all human resources
// ==============================
const getHumanResources = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM human_resources ORDER BY id ASC`);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching human resources:", err.message);
    res.status(500).json({ error: "Server error while fetching human resources" });
  }
};

// ==============================
// GET human resources by activity
// ==============================
const getHumanResourcesByActivity = async (req, res) => {
  const { activity_id } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM human_resources WHERE activity_id = $1 ORDER BY id ASC`,
      [activity_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching human resources by activity:", err.message);
    res.status(500).json({ error: "Server error while fetching human resources by activity" });
  }
};

// ==============================
// CREATE new human resource
// ==============================
const createHumanResource = async (req, res) => {
  try {
    const { activity_id, gender, amount, experience, department } = req.body;

    if (!activity_id || !amount) {
      return res.status(400).json({ error: "Activity ID and amount are required" });
    }

    const result = await pool.query(
      `INSERT INTO human_resources (activity_id, gender, amount, experience, department)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [activity_id, gender || null, amount, experience || null, department || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating human resource:", err.message);
    res.status(500).json({ error: "Server error while creating human resource" });
  }
};

// ==============================
// UPDATE a human resource
// ==============================
const updateHumanResource = async (req, res) => {
  const { id } = req.params;
  const { gender, amount, experience, department } = req.body;

  try {
    const result = await pool.query(
      `UPDATE human_resources
       SET gender=$1, amount=$2, experience=$3, department=$4, updated_at=NOW()
       WHERE id=$5 RETURNING *`,
      [gender || null, amount, experience || null, department || null, id]
    );

    if (!result.rows.length)
      return res.status(404).json({ error: "Human resource not found" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating human resource:", err.message);
    res.status(500).json({ error: "Server error while updating human resource" });
  }
};

// ==============================
// DELETE a human resource
// ==============================
const deleteHumanResource = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `DELETE FROM human_resources WHERE id=$1 RETURNING *`,
      [id]
    );

    if (!result.rows.length)
      return res.status(404).json({ error: "Human resource not found" });

    res.json({ message: "Human resource deleted successfully", resource: result.rows[0] });
  } catch (err) {
    console.error("Error deleting human resource:", err.message);
    res.status(500).json({ error: "Server error while deleting human resource" });
  }
};

module.exports = {
  getHumanResources,
  getHumanResourcesByActivity,
  createHumanResource,
  updateHumanResource,
  deleteHumanResource,
};
