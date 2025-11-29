// utils/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Keep original name but append timestamp for uniqueness
    const nameWithoutExt = path.parse(file.originalname).name.replace(/\s+/g, "_");
    const ext = path.extname(file.originalname);
    const timestamp = Date.now();
    cb(null, `${nameWithoutExt}_${timestamp}${ext}`);
  },
});

// File filter (accept PDF, DOC, DOCX, images)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|jpg|jpeg|png/;
  const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeType = allowedTypes.test(file.mimetype);
  if (extName && mimeType) cb(null, true);
  else cb(new Error("Only PDF, DOC, DOCX, JPG, PNG files are allowed"));
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
