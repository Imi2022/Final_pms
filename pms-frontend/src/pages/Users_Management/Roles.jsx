import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

function Roles() {
  const { roles = [], permissions = [], addRole, updateRole, deleteRole } = useContext(DataContext);
  const [formData, setFormData] = useState({ name: "", permissions: [] });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleChangeName = (e) => setFormData({ ...formData, name: e.target.value });

  const handlePermissionChange = (permId) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter((id) => id !== permId)
        : [...prev.permissions, permId],
    }));
  };

  const resetForm = () => {
    setFormData({ name: "", permissions: [] });
    setEditId(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return alert("Role name is required!");
    if (formData.permissions.length === 0) return alert("Select at least one permission!");

    try {
      const payload = { name: formData.name.trim(), permissions: formData.permissions };

      const res = editId ? await updateRole(editId, payload) : await addRole(payload);
      if (!res.success) return alert(res.error || "Failed to save role.");
      resetForm();
    } catch (err) {
      console.error("Role save error:", err);
      alert("Failed to save role. Check console for details.");
    }
  };

  const handleEdit = (role) => {
    let rolePermIds = [];
    if (Array.isArray(role.permissions)) rolePermIds = role.permissions;
    else if (typeof role.permissions === "string") {
      try {
        rolePermIds = JSON.parse(role.permissions);
      } catch {
        rolePermIds = [];
      }
    }

    setFormData({ name: role.name || "", permissions: rolePermIds });
    setEditId(role.role_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    try {
      const res = await deleteRole(id);
      if (!res.success) return alert(res.error || "Failed to delete role.");
    } catch (err) {
      console.error("Role delete error:", err);
    }
  };

  const formatPermissionName = (name) =>
    name
      ?.split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ") || "Unnamed";

  const getPermissionNames = (permIds) =>
    Array.isArray(permIds)
      ? permIds
          .map((id) => formatPermissionName(permissions.find((p) => p.permission_id === id)?.name))
          .filter(Boolean)
          .join(", ")
      : "";

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "20px" }}>
        <button
          onClick={() => setShowForm(true)}
          style={{
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "10px 15px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          + Add Role
        </button>
      </div>

      {showForm && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "10px",
              width: "400px",
              boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
            }}
          >
            <h3 style={{ marginBottom: "15px" }}>{editId ? "Edit Role" : "Add New Role"}</h3>
            <input
              placeholder="Role Name"
              value={formData.name}
              onChange={handleChangeName}
              style={{
                marginBottom: "15px",
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "6px",
              }}
            />
            <div style={{ maxHeight: "200px", overflowY: "auto", marginBottom: "15px" }}>
              {permissions.map((perm) => (
                <label key={perm.permission_id} style={{ display: "block", margin: "5px 0" }}>
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(perm.permission_id)}
                    onChange={() => handlePermissionChange(perm.permission_id)}
                    style={{ marginRight: "8px" }}
                  />
                  {formatPermissionName(perm.name)}
                </label>
              ))}
            </div>
            <div style={{ textAlign: "right" }}>
              <button
                onClick={handleSave}
                style={{
                  backgroundColor: "#1976d2",
                  color: "white",
                  border: "none",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  marginRight: "10px",
                }}
              >
                {editId ? "Update" : "Save"}
              </button>
              <button
                onClick={resetForm}
                style={{
                  backgroundColor: "#ccc",
                  border: "none",
                  padding: "8px 12px",
                  borderRadius: "6px",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          backgroundColor: "#fff",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5" }}>
            <th style={{ border: "1px solid #ddd", padding: "10px" }}>Role Name</th>
            <th style={{ border: "1px solid #ddd", padding: "10px" }}>Permissions</th>
            <th style={{ border: "1px solid #ddd", padding: "10px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {roles.length > 0 ? (
            roles.map((r) => {
              let rolePermIds = [];
              if (Array.isArray(r.permissions)) rolePermIds = r.permissions;
              else if (typeof r.permissions === "string") {
                try {
                  rolePermIds = JSON.parse(r.permissions);
                } catch {
                  rolePermIds = [];
                }
              }

              return (
                <tr key={r.role_id}>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{r.name}</td>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                    {getPermissionNames(rolePermIds)}
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                    <button
                      onClick={() => handleEdit(r)}
                      style={{
                        backgroundColor: "#4caf50",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "5px",
                        marginRight: "5px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <EditIcon fontSize="small" /> 
                    </button>
                    <button
                      onClick={() => handleDelete(r.role_id)}
                      style={{
                        backgroundColor: "#f44336",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "5px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <DeleteIcon fontSize="small" /> 
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: "center", padding: "10px" }}>
                No roles found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Roles;
