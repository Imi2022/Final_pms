const express = require("express");
const router = express.Router();

const {
  getProjectReports,
  getTaskReports,
  getFinancialReports,
  exportReportPDF,
  exportReportExcel,
} = require("../controllers/reportController");

// Report endpoints
router.get("/projects", getProjectReports);
router.get("/tasks", getTaskReports);
router.get("/financial", getFinancialReports);

// Export endpoints
router.get("/export/pdf/:type", exportReportPDF);
router.get("/export/excel/:type", exportReportExcel);

module.exports = router;
