const ExcelJS = require("exceljs");
const path = require("path");

const generateExcel = async (data, type) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`${type} Report`);

  if (data.length > 0) {
    sheet.columns = Object.keys(data[0]).map((key) => ({
      header: key,
      key: key,
    }));
    data.forEach((item) => sheet.addRow(item));
  }

  const filePath = path.resolve(`./reports/${type}.xlsx`);
  await workbook.xlsx.writeFile(filePath);
  return filePath;
};

module.exports = { generateExcel };
