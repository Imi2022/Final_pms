import React, { useContext, useState, useEffect } from "react";
import { DataContext } from "../../context/DataContext";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const Clients = () => {
  const {
    clients = [],
    fetchClients,
    addClient,
    updateClient,
    deleteClient,
  } = useContext(DataContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    organization_type: "",
  });

  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchClients(); // fetch once on mount
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email) {
      setError("Name and Email are required.");
      return;
    }

    let res;

    if (editId) {
      res = await updateClient(editId, formData);
    } else {
      res = await addClient(formData);
    }

    if (!res?.success) {
      setError(res?.error || "Failed to save client.");
      return;
    }

    await fetchClients();
    resetForm();
  };

  const handleEdit = (client) => {
    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      organization: client.organization || "",
      organization_type: client.organization_type || "",
    });
    setEditId(client.id);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this client?")) return;

    const res = await deleteClient(id);

    if (res?.success) {
      await fetchClients();
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      organization: "",
      organization_type: "",
    });
    setEditId(null);
    setShowForm(false);
    setError("");
  };

  // ------- Styles -------
  const modalOverlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.3)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  };

  const modalStyle = {
    background: "#fff",
    padding: 20,
    width: 360,
    borderRadius: 10,
    boxShadow: "0 3px 14px rgba(0,0,0,0.25)",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
  };

  const thTdStyle = {
    border: "1px solid #eee",
    padding: "12px",
    textAlign: "left",
  };

  const thStyle = {
    backgroundColor: "#4f46e5",
    color: "#fff",
    fontWeight: "600",
  };

  const iconButton = {
    border: "none",
    background: "none",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "6px",
    transition: "background 0.2s",
  };

  // ------- UI -------
  return (
    <div style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Clients Management</h2>
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "8px 14px",
            backgroundColor: "#4f46e5",
            color: "#fff",
            border: "none",
            borderRadius: 6,
          }}
        >
          + Add Client
        </button>
      </div>

      {/* Clients Table */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={{ ...thTdStyle, ...thStyle }}>Name</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Email</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Phone</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Organization</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.length > 0 ? (
            clients.map((c) => (
              <tr key={c.id}>
                <td style={thTdStyle}>{c.name}</td>
                <td style={thTdStyle}>{c.email || "-"}</td>
                <td style={thTdStyle}>{c.phone || "-"}</td>
                <td style={thTdStyle}>{c.organization || "-"}</td>
                <td style={thTdStyle}>
                  <button
                    style={{ ...iconButton, color: "#fbbf24" }}
                    onClick={() => handleEdit(c)}
                  >
                    <EditIcon />
                  </button>
                  <button
                    style={{ ...iconButton, color: "#ef4444" }}
                    onClick={() => handleDelete(c.id)}
                  >
                    <DeleteIcon />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td style={thTdStyle} colSpan={5} align="center">
                No clients found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Modal */}
      {showForm && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <h3>{editId ? "Edit Client" : "Add Client"}</h3>
            {error && <p style={{ color: "red" }}>{error}</p>}

            {Object.keys(formData).map((key) => (
              <input
                key={key}
                name={key}
                value={formData[key]}
                placeholder={key.replace("_", " ").toUpperCase()}
                onChange={handleChange}
                style={{ width: "100%", padding: 8, marginBottom: 10 }}
              />
            ))}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={handleSubmit}
                style={{
                  padding: "8px 14px",
                  backgroundColor: "#4f46e5",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                }}
              >
                {editId ? "Update" : "Save"}
              </button>

              <button
                onClick={resetForm}
                style={{
                  padding: "8px 14px",
                  marginLeft: 10,
                  backgroundColor: "#ddd",
                  border: "none",
                  borderRadius: 6,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
