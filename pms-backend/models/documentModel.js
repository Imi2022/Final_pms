const pool = require("../config/db");

const Document = {
  // GET ALL DOCUMENTS
  getAll: async () => {
    const res = await pool.query("SELECT * FROM documents ORDER BY created_at DESC");
    return res.rows;
  },

  // GET BY PROJECT
  getByProject: async (project_id) => {
    const res = await pool.query(
      "SELECT * FROM documents WHERE project_id = $1 ORDER BY created_at DESC",
      [project_id]
    );
    return res.rows;
  },

  // GET BY ID
  getById: async (id) => {
    const res = await pool.query("SELECT * FROM documents WHERE document_id = $1", [id]);
    return res.rows[0];
  },

  // CREATE DOCUMENT
  create: async ({ project_id, title, document_type, file_path, original_filename, created_by, current_approver }) => {
    const res = await pool.query(
      `INSERT INTO documents (project_id, title, document_type, file_path, original_filename, created_by, current_approver)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [project_id || null, title, document_type, file_path, original_filename, created_by, current_approver || 1]
    );
    return res.rows[0];
  },

  // UPDATE DOCUMENT
  update: async (id, { title, document_type, file_path, status, current_approver }) => {
    const res = await pool.query(
      `UPDATE documents 
       SET title = COALESCE($1, title),
           document_type = COALESCE($2, document_type),
           file_path = COALESCE($3, file_path),
           status = COALESCE($4, status),
           current_approver = COALESCE($5, current_approver)
       WHERE document_id = $6
       RETURNING *`,
      [title, document_type, file_path, status, current_approver, id]
    );
    return res.rows[0];
  },

  // DELETE DOCUMENT
  delete: async (id) => {
    const res = await pool.query(
      "DELETE FROM documents WHERE document_id = $1 RETURNING *",
      [id]
    );
    return res.rows[0];
  },

  // COMMENTS
  addComment: async (document_id, comment, commented_by) => {
    const res = await pool.query(
      `INSERT INTO document_comments (document_id, comment, commented_by)
       VALUES ($1,$2,$3) RETURNING *`,
      [document_id, comment, commented_by]
    );
    return res.rows[0];
  },

  getComments: async (document_id) => {
    const res = await pool.query(
      "SELECT * FROM document_comments WHERE document_id = $1 ORDER BY created_at ASC",
      [document_id]
    );
    return res.rows;
  },

  // APPROVALS
  addApproval: async (document_id, status, action_by, comment) => {
    const res = await pool.query(
      `INSERT INTO document_approvals (document_id, status, action_by, comment)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [document_id, status, action_by, comment]
    );
    return res.rows[0];
  },

  getApprovals: async (document_id) => {
    const res = await pool.query(
      "SELECT * FROM document_approvals WHERE document_id = $1 ORDER BY created_at ASC",
      [document_id]
    );
    return res.rows;
  }
};

module.exports = Document;
