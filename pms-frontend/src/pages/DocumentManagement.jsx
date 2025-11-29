import React, { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
import { DataContext } from "../context/DataContext";
import { FaDownload, FaEllipsisV, FaTrash, FaEdit, FaPaperPlane, FaFilePdf, FaImage, FaCheck, FaEye, FaUpload } from "react-icons/fa";
import { useDropzone } from "react-dropzone";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DocumentManagement() {
  const { projects = [], currentUser, fetchProjects } = useContext(DataContext);

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form modal
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);

  // Detail modal
  const [detailDoc, setDetailDoc] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const detailRef = useRef();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const documentsPerPage = 8;

  useEffect(() => {
    if (currentUser) {
      fetchProjects();
      fetchDocuments();
    }
  }, [currentUser]);

  useEffect(() => {
    const onClick = (e) => {
      if (detailRef.current && !detailRef.current.contains(e.target)) {
        setDetailDoc(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/documents`);
      setDocuments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("fetchDocuments:", err);
      alert("Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------
     Form Modal Handlers
     ------------------------- */
  const openCreateForm = () => {
    setIsEditing(false);
    setEditingDoc(null);
    setShowForm(true);
  };

  const openEditForm = (doc) => {
    setIsEditing(true);
    setEditingDoc(doc);
    setShowForm(true);
  };

  /* -------------------------
     Delete
     ------------------------- */
  const deleteDocument = async (docId) => {
    if (!window.confirm("Delete this document? This cannot be undone.")) return;
    try {
      await axios.delete(`${BASE_URL}/api/documents/${docId}`);
      setDocuments((prev) => prev.filter((d) => d.document_id !== docId));
    } catch (err) {
      console.error("deleteDocument:", err);
      alert("Delete failed");
    }
  };

  /* -------------------------
     Detail / comments / approvals
     ------------------------- */
  const openDetail = async (doc) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/documents/${doc.document_id}`);
      setDetailDoc(res.data);
      setPreviewOpen(false);
    } catch (err) {
      console.error("openDetail", err);
      setDetailDoc(doc);
    }
  };

  const submitComment = async () => {
    if (!commentText || !detailDoc) return;
    try {
      const res = await axios.post(`${BASE_URL}/api/documents/${detailDoc.document_id}/comment`, {
        comment: commentText,
        commented_by: currentUser?.id ?? currentUser?.user_id ?? 0,
      });
      setDetailDoc((prev) => ({ ...prev, comments: [...(prev.comments || []), res.data] }));
      setDocuments((prev) =>
        prev.map((d) =>
          d.document_id === detailDoc.document_id
            ? { ...d, comments: [...(d.comments || []), res.data] }
            : d
        )
      );
      setCommentText("");
    } catch (err) {
      console.error("submitComment", err);
      alert("Adding comment failed");
    }
  };

  const approveDocument = async () => {
    if (!detailDoc) return;
    try {
      const res = await axios.post(`${BASE_URL}/api/documents/${detailDoc.document_id}/approval`, {
        action_by: currentUser?.id ?? currentUser?.user_id ?? 0,
        comment: "Approved from UI",
      });
      setDetailDoc((prev) => ({ ...prev, approvals: [...(prev.approvals || []), res.data] }));
      setDocuments((prev) =>
        prev.map((d) =>
          d.document_id === detailDoc.document_id
            ? { ...d, approvals: [...(d.approvals || []), res.data] }
            : d
        )
      );
      alert("Document approved");
    } catch (err) {
      console.error("approveDocument", err);
      alert("Approval failed");
    }
  };

  /* -------------------------
     File preview helpers
     ------------------------- */
  const isImage = (filename) => filename && ["png", "jpg", "jpeg", "gif", "webp"].includes(filename.split(".").pop().toLowerCase());
  const isPdf = (filename) => filename && filename.split(".").pop().toLowerCase() === "pdf";

  const openPreview = (doc) => {
    setDetailDoc(doc);
    setPreviewOpen(true);
  };

  /* -------------------------
     Pagination helpers
     ------------------------- */
  const indexOfLast = currentPage * documentsPerPage;
  const indexOfFirst = indexOfLast - documentsPerPage;
  const currentDocuments = documents.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(documents.length / documentsPerPage);

  return (
    <div style={{ padding: 20, minHeight: "auto", fontFamily: "'Inter', sans-serif", background: "#f7f7fb" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ margin: 0 }}>Document Management</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={openCreateForm} style={btnPrimary}>+ New Document</button>
          <button onClick={fetchDocuments} style={btnMuted}>Refresh</button>
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 10, padding: 12, boxShadow: "0 6px 18px rgba(15,23,42,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
              {["Title", "Type", "Project", "File", "Approvals", "Comments", "Actions"].map((h) => (
                <th key={h} style={{ padding: "12px 10px", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 20 }}>Loading...</td></tr>
            ) : currentDocuments.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 20, color: "#6b7280" }}>No documents found.</td></tr>
            ) : currentDocuments.map((doc) => (
              <tr key={doc.document_id} style={{ borderBottom: "1px solid #f1f1f1" }}>
                <td style={{ padding: "10px" }}>{doc.title}</td>
                <td style={{ padding: "10px" }}>{doc.document_type}</td>
                <td style={{ padding: "10px" }}>{projects.find(p => p.project_id === doc.project_id)?.title || "--"}</td>
                <td style={{ padding: "10px" }}>
                  {doc.file_path ? (
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <a href={`${BASE_URL}${doc.file_path}`} download={doc.original_filename} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "none", display: "flex", gap: 8, alignItems: "center" }}>
                        <FaDownload /> <span>{doc.original_filename || doc.file_path.split("/").pop()}</span>
                      </a>
                      <button onClick={() => openPreview(doc)} title="Preview" style={iconBtn}>
                        {isPdf(doc.original_filename || doc.file_path) ? <FaFilePdf /> : <FaImage />}
                      </button>
                    </div>
                  ) : <span style={{ color: "#9ca3af" }}>—</span>}
                </td>
                <td style={{ padding: "10px" }}>{doc.approvals?.length || 0}</td>
                <td style={{ padding: "10px" }}>{doc.comments?.length || 0}</td>
                <td style={{ padding: "10px", position: "relative" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => openDetail(doc)} style={tinyBtn}><FaEye /> Detail</button>
                    <button onClick={() => openEditForm(doc)} style={tinyBtn}><FaEdit /> Edit</button>
                    <button onClick={() => deleteDocument(doc.document_id)} style={tinyDanger}><FaTrash /></button>
                    <button onClick={() => { setDetailDoc(doc); approveDocument(); }} style={tinyApprove} title="Quick approve"><FaCheck /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ marginTop: 12, display: "flex", justifyContent: "center", gap: 8 }}>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #e5e7eb", background: currentPage === i + 1 ? "#4F46E5" : "#fff", color: currentPage === i + 1 ? "#fff" : "#000" }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===========================
          Form Modal
          =========================== */}
      {showForm && (
        <DocumentFormModal
          isEditing={isEditing}
          editingDoc={editingDoc}
          projects={projects}
          currentUser={currentUser}
          onClose={() => setShowForm(false)}
          onSaved={(uploadedDocs) => {
            setDocuments((prev) => [...uploadedDocs, ...prev]);
            setShowForm(false);
          }}
        />
      )}

      {/* ===========================
          Detail / Comments / Approvals
          =========================== */}
      {detailDoc && (
        <DetailModal
          doc={detailDoc}
          setDoc={setDetailDoc}
          projects={projects}
          currentUser={currentUser}
          approveDocument={approveDocument}
          submitComment={submitComment}
          commentText={commentText}
          setCommentText={setCommentText}
          detailRef={detailRef}
        />
      )}

      {/* ===========================
          Preview modal
          =========================== */}
      {previewOpen && detailDoc && (
        <PreviewModal doc={detailDoc} setPreviewOpen={setPreviewOpen} />
      )}
    </div>
  );
}

/* ============================
   Document Form Modal
   ============================ */
function DocumentFormModal({ isEditing, editingDoc, projects, currentUser, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: editingDoc?.title || "",
    document_type: editingDoc?.document_type || "",
    project_id: editingDoc?.project_id || "",
    files: []
  });

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      "image/*": [],
      "application/pdf": []
    },
    onDrop: (acceptedFiles) => {
      const filesWithPreview = acceptedFiles.map(file => ({
        file,
        preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null
      }));
      setForm(prev => ({ ...prev, files: [...prev.files, ...filesWithPreview] }));
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!form.title || !form.document_type) return alert("Title and type required");

    if (form.files.length === 0) return alert("Please select at least one file");

    const uploadedDocs = [];

    for (let f of form.files) {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("document_type", form.document_type);
      if (form.project_id) fd.append("project_id", form.project_id);
      fd.append("created_by", currentUser?.id ?? currentUser?.user_id ?? 0);
      fd.append("file", f.file);

      try {
        const res = await axios.post(`${BASE_URL}/api/documents/upload`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        uploadedDocs.push(res.data);
      } catch (err) {
        console.error("Upload failed:", err);
        alert(`Failed to upload ${f.file.name}`);
      }
    }

    form.files.forEach(f => f.preview && URL.revokeObjectURL(f.preview));
    onSaved(uploadedDocs);

    setForm({ title: "", document_type: "", project_id: "", files: [] });
  };

  const removeFile = (index) => {
    const f = form.files[index];
    if (f.preview) URL.revokeObjectURL(f.preview);
    setForm(prev => ({ ...prev, files: prev.files.filter((_, i) => i !== index) }));
  };

  return (
    <div style={modalOverlay}>
      <div style={{ ...modalBox, width: 650 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>{isEditing ? "Edit Document" : "Upload Documents"}</h3>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>

        <form onSubmit={submitForm} style={{ marginTop: 12, display: "grid", gap: 10 }}>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Title" style={inputStyle} />
          <input name="document_type" value={form.document_type} onChange={handleChange} placeholder="Document Type" style={inputStyle} />
          <select name="project_id" value={form.project_id} onChange={handleChange} style={inputStyle}>
            <option value="">-- No Project --</option>
            {projects.map(p => <option key={p.project_id} value={p.project_id}>{p.title}</option>)}
          </select>

          <div {...getRootProps()} style={{ border: "2px dashed #d1d5db", padding: 20, borderRadius: 6, textAlign: "center", cursor: "pointer" }}>
            <input {...getInputProps()} />
            <p>Drag & drop files here, or click to select files <FaUpload /></p>
          </div>

          {form.files.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 10 }}>
              {form.files.map((f, i) => (
                <div key={i} style={{ width: 120, border: "1px solid #ddd", borderRadius: 6, padding: 6, position: "relative" }}>
                  {f.preview ? (
                    <img src={f.preview} alt={f.file.name} style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 4 }} />
                  ) : (
                    <div style={{ width: "100%", height: 80, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 28 }}>
                      <FaFilePdf />
                    </div>
                  )}
                  <div style={{ fontSize: 12, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.file.name}</div>
                  <button type="button" onClick={() => removeFile(i)} style={{ position: "absolute", top: 2, right: 2, background: "#f87171", border: "none", borderRadius: "50%", width: 20, height: 20, color: "#fff", cursor: "pointer" }}>×</button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" onClick={onClose} style={btnMuted}>Cancel</button>
            <button type="submit" style={btnPrimary}>{isEditing ? "Update" : "Upload"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================
   Detail & Preview Modals
   ============================ */
function DetailModal({ doc, setDoc, projects, currentUser, approveDocument, submitComment, commentText, setCommentText, detailRef }) {
  const isImage = (filename) => filename && ["png", "jpg", "jpeg", "gif", "webp"].includes(filename.split(".").pop().toLowerCase());
  const isPdf = (filename) => filename && filename.split(".").pop().toLowerCase() === "pdf";
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  return (
    <div style={modalOverlay}>
      <div ref={detailRef} style={{ ...modalBox, width: 700, maxHeight: "80vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Document Details</h3>
          <button onClick={() => setDoc(null)} style={closeBtn}>✕</button>
        </div>

        <div style={{ marginTop: 10 }}>
          <p><strong>Title:</strong> {doc.title}</p>
          <p><strong>Type:</strong> {doc.document_type}</p>
          <p><strong>Project:</strong> {projects.find(p => p.project_id === doc.project_id)?.title || "--"}</p>
          {doc.file_path && (
            <div style={{ marginTop: 10 }}>
              {isPdf(doc.original_filename || doc.file_path) ? (
                <iframe src={`${BASE_URL}${doc.file_path}`} width="100%" height="400px" title="PDF Preview"></iframe>
              ) : isImage(doc.original_filename || doc.file_path) ? (
                <img src={`${BASE_URL}${doc.file_path}`} alt="preview" style={{ width: "100%", borderRadius: 6 }} />
              ) : <a href={`${BASE_URL}${doc.file_path}`} download>Download File</a>}
            </div>
          )}
        </div>

        {/* Approvals */}
        <div style={{ marginTop: 12 }}>
          <strong>Approvals:</strong>
          <ul>
            {(doc.approvals || []).map((a, i) => (
              <li key={i}>{a.action_by_name || a.action_by} - {a.comment || ""}</li>
            ))}
          </ul>
        </div>

        {/* Comments */}
        <div style={{ marginTop: 12 }}>
          <strong>Comments:</strong>
          <ul>
            {(doc.comments || []).map((c, i) => (
              <li key={i}>{c.commented_by_name || c.commented_by}: {c.comment}</li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={{ flex: 1, padding: 6, borderRadius: 4, border: "1px solid #d1d5db" }}
            />
            <button onClick={submitComment} style={btnPrimary}><FaPaperPlane /></button>
          </div>
        </div>

        <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={approveDocument} style={btnPrimary}>Approve</button>
        </div>
      </div>
    </div>
  );
}

function PreviewModal({ doc, setPreviewOpen }) {
  const isImage = (filename) => filename && ["png", "jpg", "jpeg", "gif", "webp"].includes(filename.split(".").pop().toLowerCase());
  const isPdf = (filename) => filename && filename.split(".").pop().toLowerCase() === "pdf";
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  return (
    <div style={modalOverlay}>
      <div style={{ ...modalBox, width: 700, maxHeight: "80vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={() => setPreviewOpen(false)} style={closeBtn}>✕</button>
        </div>
        {isPdf(doc.original_filename || doc.file_path) ? (
          <iframe src={`${BASE_URL}${doc.file_path}`} width="100%" height="500px" title="PDF Preview"></iframe>
        ) : isImage(doc.original_filename || doc.file_path) ? (
          <img src={`${BASE_URL}${doc.file_path}`} alt="preview" style={{ width: "100%", borderRadius: 6 }} />
        ) : <a href={`${BASE_URL}${doc.file_path}`} download>Download File</a>}
      </div>
    </div>
  );
}

/* ============================
   Styles
   ============================ */
const modalOverlay = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999 };
const modalBox = { background: "#fff", borderRadius: 10, padding: 20, position: "relative" };
const closeBtn = { border: "none", background: "transparent", fontSize: 20, cursor: "pointer" };
const btnPrimary = { background: "#4F46E5", color: "#fff", padding: "6px 12px", borderRadius: 6, border: "none", cursor: "pointer" };
const btnMuted = { background: "#e5e7eb", color: "#111827", padding: "6px 12px", borderRadius: 6, border: "none", cursor: "pointer" };
const tinyBtn = { background: "#f3f4f6", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 };
const tinyDanger = { background: "#ef4444", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", gap: 4 };
const tinyApprove = { background: "#10b981", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", gap: 4 };
const inputStyle = { padding: 8, borderRadius: 6, border: "1px solid #d1d5db" };
const iconBtn = { background: "#e5e7eb", border: "none", borderRadius: 4, padding: 4, cursor: "pointer" };
