const fs = require("fs");
const path = require("path");
const reportService = require("../services/reportService");
const { generatePDF } = require("../utils/exportPDF");
const { generateExcel } = require("../utils/exportExcel");

// Allowed report types
const VALID_REPORT_TYPES = ["project", "task", "financial"];

const validateReportType = (type) => {
if (!VALID_REPORT_TYPES.includes(type)) {
const err = new Error(`Invalid report type: ${type}`);
err.status = 400;
throw err;
}
};

exports.getProjectReports = async (req, res) => {
try {
const data = await reportService.projectReport();
res.json(data);
} catch (err) {
res.status(500).json({ message: `Failed to fetch project reports: ${err.message}` });
}
};

exports.getTaskReports = async (req, res) => {
try {
const data = await reportService.taskReport();
res.json(data);
} catch (err) {
res.status(500).json({ message: `Failed to fetch task reports: ${err.message}` });
}
};

exports.getFinancialReports = async (req, res) => {
try {
const data = await reportService.financialReport();
res.json(data);
} catch (err) {
res.status(500).json({ message: `Failed to fetch financial reports: ${err.message}` });
}
};

// ======================
// Export PDF
// ======================
exports.exportReportPDF = async (req, res) => {
try {
const { type } = req.params;
validateReportType(type);


const data = await reportService.getDataByType(type);
const pdfBuffer = await generatePDF(data, type); // assuming generatePDF returns a Buffer

res.setHeader("Content-Type", "application/pdf");
res.setHeader("Content-Disposition", `attachment; filename=${type}_report.pdf`);
res.send(pdfBuffer);


} catch (err) {
res.status(err.status || 500).json({ message: `Failed to export ${req.params.type} report as PDF: ${err.message}` });
}
};

// ======================
// Export Excel
// ======================
exports.exportReportExcel = async (req, res) => {
try {
const { type } = req.params;
validateReportType(type);

const data = await reportService.getDataByType(type);
const filePath = await generateExcel(data, type); // returns temporary file path

res.download(filePath, `${type}_report.xlsx`, (err) => {
  if (err) {
    console.error("Excel download error:", err);
  }
  // Delete temp file after download
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
});


} catch (err) {
res.status(err.status || 500).json({ message: `Failed to export ${req.params.type} report as Excel: ${err.message}` });
}
};
