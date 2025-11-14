// Permissions.jsx
import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const Permissions = () => {
  const { permissions, addPermission, updatePermission, deletePermission } =
    useContext(DataContext);

  const [formData, setFormData] = useState({ name: "" });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ name: e.target.value });
    setErrorMsg("");
  };

  const resetForm = () => {
    setFormData({ name: "" });
    setEditId(null);
    setShowForm(false);
    setErrorMsg("");
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setErrorMsg("Permission name is required!");
      return;
    }

    try {
      const permData = { name: formData.name };
      const result = editId
        ? await updatePermission(editId, permData)
        : await addPermission(permData);

      if (!result.success) setErrorMsg(result.error);
      else resetForm();
    } catch (err) {
      setErrorMsg("Unexpected error. Please try again.");
      console.error(err);
    }
  };

  const handleEdit = (perm) => {
    setFormData({ name: perm.name });
    setEditId(perm.permission_id);
    setShowForm(true);
    setErrorMsg("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this permission?")) return;
    try {
      const result = await deletePermission(id);
      if (!result.success) alert(result.error);
    } catch (err) {
      console.error(err);
      alert("Failed to delete permission.");
    }
  };

  const styles = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      backgroundColor: "rgba(0,0,0,0.4)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    },
    modal: {
      width: "400px",
      backgroundColor: "#fff",
      padding: "30px",
      borderRadius: "12px",
      display: "flex",
      flexDirection: "column",
      gap: "15px",
    },
    input: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", width: "100%" },
    buttonPrimary: { padding: "10px 18px", border: "none", borderRadius: "6px", backgroundColor: "#007bff", color: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" },
    buttonDanger: { padding: "10px 18px", border: "none", borderRadius: "6px", backgroundColor: "#dc3545", color: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" },
    buttonAdd: { backgroundColor: "#28a745", color: "#fff", padding: "10px 18px", border: "none", borderRadius: "6px", cursor: "pointer" },
    table: { width: "100%", borderCollapse: "collapse", marginTop: "20px" },
    th: { padding: "12px", backgroundColor: "#f2f2f2", textAlign: "left", borderBottom: "2px solid #ddd" },
    td: { padding: "10px", borderBottom: "1px solid #ddd" },
    actionButtons: { display: "flex", gap: "8px" },
    errorMsg: { color: "red", fontSize: "14px" },
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Permissions Management</h2>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
        <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>
          + Add Permission
        </button>
      </div>

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>{editId ? "Edit Permission" : "Add New Permission"}</h3>
            <input
              style={styles.input}
              placeholder="Permission Name"
              value={formData.name}
              onChange={handleChange}
            />
            {errorMsg && <span style={styles.errorMsg}>{errorMsg}</span>}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button style={styles.buttonPrimary} onClick={handleSave}>
                {editId ? <><EditIcon fontSize="small" /> Update</> : <><EditIcon fontSize="small" /> Save</>}
              </button>
              <button style={styles.buttonDanger} onClick={resetForm}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>ID</th>
            <th style={styles.th}>Permission Name</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {permissions.length > 0 ? (
            permissions.map((p) => (
              <tr key={p.permission_id}>
                <td style={styles.td}>{p.permission_id}</td>
                <td style={styles.td}>{p.name}</td>
                <td style={styles.td}>
                  <div style={styles.actionButtons}>
                    <button style={styles.buttonPrimary} onClick={() => handleEdit(p)}>
                      <EditIcon fontSize="small" /> 
                    </button>
                    <button style={styles.buttonDanger} onClick={() => handleDelete(p.permission_id)}>
                      <DeleteIcon fontSize="small" /> 
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td style={styles.td} colSpan="3">
                No permissions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Permissions;
