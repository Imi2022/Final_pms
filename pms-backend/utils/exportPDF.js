const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const generatePDF = async (data, type) => {
  const doc = new PDFDocument();
  const filePath = path.resolve(`./reports/${type}.pdf`);
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(18).text(`Report: ${type.toUpperCase()}`, { align: "center" });
  doc.moveDown();

  data.forEach((item) => {
    doc.fontSize(12).text(JSON.stringify(item));
    doc.moveDown(0.5);
  });

  doc.end();
  return fs.createReadStream(filePath);
};

module.exports = { generatePDF };
