const pool = require("../config/db");

const reportService = {
  async projectReport() {
    const { rows } = await pool.query(`
      SELECT p.project_id, p.name AS project_name, p.status,
        COUNT(t.task_id) AS total_tasks,
        SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks
      FROM projects p
      LEFT JOIN tasks t ON p.project_id = t.project_id
      GROUP BY p.project_id
      ORDER BY p.project_id DESC
    `);
    return rows;
  },

  async taskReport() {
    const { rows } = await pool.query(`
      SELECT task_id, title, status, assigned_to, end_date AS due_date
      FROM tasks
      ORDER BY end_date ASC
    `);
    return rows;
  },

  async financialReport() {
    const { rows } = await pool.query(`
      SELECT p.name AS project, f.budget, f.spent, (f.budget - f.spent) AS remaining
      FROM finances f
      JOIN projects p ON f.project_id = p.project_id
    `);
    return rows;
  },

  async getDataByType(type) {
    switch (type) {
      case "projects":
        return this.projectReport();
      case "tasks":
        return this.taskReport();
      case "financial":
        return this.financialReport();
      default:
        return [];
    }
  },
};

module.exports = reportService;
