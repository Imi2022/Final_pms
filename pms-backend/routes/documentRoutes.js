const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const documentController = require("../controllers/documentController");

// --------------------------
// Multer setup for file uploads
// --------------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // make sure this folder exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// --------------------------
// Document Routes
// --------------------------
router.get("/", documentController.getAllDocuments); // GET /documents?project_id=optional
router.get("/:id", documentController.getDocument); // GET /documents/:id
router.post("/upload", upload.single("file"), documentController.createDocument); // POST /documents/upload
router.put("/:id", upload.single("file"), documentController.updateDocument); // PUT /documents/:id

// Comments
router.post("/:id/comment", documentController.addComment); // POST /documents/:id/comment
router.get("/:id/comments", documentController.getComments); // GET /documents/:id/comments

// Approval workflow
router.post("/:id/approval", documentController.addApproval); // POST /documents/:id/approval
router.get("/:id/approvals", documentController.getApprovals); // GET /documents/:id/approvals

module.exports = router;
