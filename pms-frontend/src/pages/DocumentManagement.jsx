import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { DataContext } from "../context/DataContext";

function DocumentManagement() {
    const { currentUser } = useContext(DataContext);
    const [documents, setDocuments] = useState([]);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);

    const API_URL = "http://localhost:5000/api/documents";

    // Fetch all documents
    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API_URL);
            setDocuments(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch documents:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    // Upload document
    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !title) {
            alert("Please provide both title and file.");
            return;
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("uploaded_by", currentUser?.name || "Unknown");
        formData.append("file", file);

        try {
            await axios.post(API_URL, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            alert("Document uploaded successfully!");
            setTitle("");
            setFile(null);
            fetchDocuments();
        } catch (err) {
            console.error("Error uploading document:", err);
            alert("Failed to upload document.");
        }
    };

    // Delete document
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            setDocuments((prev) => prev.filter((doc) => doc.id !== id));
        } catch (err) {
            console.error("Failed to delete document:", err);
            alert("Error deleting document.");
        }
    };

    // Search filter
    const filteredDocuments = documents.filter((doc) =>
        doc.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container" style={{ padding: "20px" }}>
            <h2 style={{ marginBottom: "15px" }}>Document Management</h2>

            {/* Upload Form */}
            <form onSubmit={handleUpload} className="upload-form" style={{ marginBottom: "20px" }}>
                <input
                    type="text"
                    placeholder="Enter document title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{ marginRight: "10px", padding: "8px", width: "250px" }}
                />
                <input
                    type="file"
                    onChange={(e) => setFile(e.target.files[0])}
                    required
                    style={{ marginRight: "10px" }}
                />
                <button type="submit" style={{ padding: "8px 15px", cursor: "pointer" }}>
                    Upload
                </button>
            </form>

            {/* Search */}
            <input
                type="text"
                placeholder="Search document..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                    marginBottom: "15px",
                    padding: "8px",
                    width: "300px",
                    display: "block",
                }}
            />

            {/* Document List */}
            {loading ? (
                <p>Loading documents...</p>
            ) : filteredDocuments.length === 0 ? (
                <p>No documents found.</p>
            ) : (
                <table
                    border="1"
                    cellPadding="10"
                    style={{ width: "100%", borderCollapse: "collapse" }}
                >
                    <thead style={{ backgroundColor: "#f0f0f0" }}>
                        <tr>
                            <th>Title</th>
                            <th>Uploaded By</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDocuments.map((doc) => (
                            <tr key={doc.id}>
                                <td>{doc.title}</td>
                                <td>{doc.uploaded_by}</td>
                                <td>{new Date(doc.uploaded_at).toLocaleString()}</td>
                                <td>
                                    <a
                                        href={`${API_URL}/download/${doc.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            marginRight: "10px",
                                            textDecoration: "none",
                                            color: "blue",
                                        }}
                                    >
                                        Download
                                    </a>
                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        style={{
                                            backgroundColor: "red",
                                            color: "white",
                                            border: "none",
                                            padding: "5px 10px",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default DocumentManagement;
