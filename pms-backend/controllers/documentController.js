const Document = require("../models/documentModel");

// GET ALL DOCUMENTS
exports.getAllDocuments = async (req, res) => {
  try {
    const { project_id } = req.query;
    const docs = project_id ? await Document.getByProject(project_id) : await Document.getAll();
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET SINGLE DOCUMENT
exports.getDocument = async (req, res) => {
  try {
    const doc = await Document.getById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE DOCUMENT
exports.createDocument = async (req, res) => {
  try {
    const { project_id, title, document_type, created_by } = req.body;
    if (!title || !document_type) return res.status(400).json({ error: "Title and Document Type are required" });

    const file_path = req.file ? `/uploads/${req.file.filename}` : null;

    const doc = await Document.create({
      project_id,
      title,
      document_type,
      file_path,
      created_by,
      current_approver: 1
    });

    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE DOCUMENT
exports.updateDocument = async (req, res) => {
  try {
    const { title, document_type, status, current_approver } = req.body;
    const file_path = req.file ? `/uploads/${req.file.filename}` : null;

    const updated = await Document.update(req.params.id, {
      title,
      document_type,
      file_path,
      status,
      current_approver
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// COMMENTS
exports.addComment = async (req, res) => {
  try {
    const { comment, commented_by } = req.body;
    const saved = await Document.addComment(req.params.id, comment, commented_by);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getComments = async (req, res) => {
  try {
    const comments = await Document.getComments(req.params.id);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// APPROVALS
exports.addApproval = async (req, res) => {
  try {
    const { action_by, comment } = req.body;
    const updated = await Document.addApproval(req.params.id, "approved", action_by, comment);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getApprovals = async (req, res) => {
  try {
    const history = await Document.getApprovals(req.params.id);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
