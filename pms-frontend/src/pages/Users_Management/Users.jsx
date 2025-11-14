import React, { useContext, useState, useEffect } from "react";
import { DataContext } from "../../context/DataContext";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const Users = () => {
  const {
    users = [],
    roles = [],
    addUser,
    updateUser,
    deleteUser,
    fetchUsers,
    setUsers,
  } = useContext(DataContext);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    selectedRoles: [],
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    if (name === "selectedRoles") {
      setFormData((prev) => ({
        ...prev,
        selectedRoles: checked
          ? [...prev.selectedRoles, parseInt(value)]
          : prev.selectedRoles.filter((id) => id !== parseInt(value)),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.full_name || !formData.email || (!editId && !formData.password)) {
      setError("Full name, email, and password are required.");
      return;
    }

    const payload = {
      full_name: formData.full_name,
      email: formData.email,
      ...(formData.password && { password: formData.password }),
      roleIds: formData.selectedRoles,
    };

    try {
      const res = editId ? await updateUser(editId, payload) : await addUser(payload);

      if (!res?.success) {
        setError(res?.error || "Failed to save user.");
      } else {
        if (!editId && res.data) {
          setUsers((prev) => [...prev, res.data]);
        } else if (editId && res.data) {
          setUsers((prev) => prev.map((u) => (u.id === editId ? res.data : u)));
        }

        resetForm();
      }
    } catch (err) {
      console.error(err);
      setError("Unexpected error occurred.");
    }
  };

  const handleEdit = (user) => {
    if (!user) return;

    const assignedRoleIds = Array.isArray(user.roles)
      ? user.roles
          .map((r) =>
            typeof r === "string"
              ? roles.find((role) => role.name === r)?.role_id
              : r.role_id
          )
          .filter(Boolean)
      : [];

    setFormData({
      full_name: user.full_name || "",
      email: user.email || "",
      password: "",
      selectedRoles: assignedRoleIds,
    });
    setEditId(user.id || null);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!id) return;
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await deleteUser(id);
      if (res?.success) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete user:", err);
    }
  };

  const resetForm = () => {
    setFormData({ full_name: "", email: "", password: "", selectedRoles: [] });
    setEditId(null);
    setShowForm(false);
    setError("");
  };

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

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <h2 style={{ margin: 0 }}>Users Management</h2>
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "8px 14px",
            backgroundColor: "#4f46e5",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
          }}
        >
          + Add User
        </button>
      </div>

      {/* Users Table */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={{ ...thTdStyle, ...thStyle }}>Full Name</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Email</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Roles</th>
            <th style={{ ...thTdStyle, ...thStyle }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(users) && users.length > 0 ? (
            users
              .filter((u) => u && u.id)
              .map((u) => (
                <tr key={u.id}>
                  <td style={thTdStyle}>{u.full_name || "-"}</td>
                  <td style={thTdStyle}>{u.email || "-"}</td>
                  <td style={thTdStyle}>
                    {Array.isArray(u.roles)
                      ? u.roles
                          .map((r) =>
                            typeof r === "string"
                              ? r
                              : r?.name || r?.role_name || "-"
                          )
                          .join(", ")
                      : "-"}
                  </td>
                  <td style={thTdStyle}>
                    <button
                      onClick={() => handleEdit(u)}
                      style={{ ...iconButton, color: "#fbbf24" }}
                      title="Edit"
                    >
                      <EditIcon />
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      style={{ ...iconButton, color: "#ef4444" }}
                      title="Delete"
                    >
                      <DeleteIcon />
                    </button>
                  </td>
                </tr>
              ))
          ) : (
            <tr>
              <td colSpan="4" style={{ ...thTdStyle, textAlign: "center", color: "#999" }}>
                No users found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Modal Form */}
      {showForm && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <h3>{editId ? "Edit User" : "Add User"}</h3>
            {error && <p style={{ color: "red" }}>{error}</p>}

            <input
              name="full_name"
              placeholder="Full Name"
              value={formData.full_name}
              onChange={handleChange}
              style={{ width: "100%", padding: 8, marginBottom: 10, borderRadius: 5 }}
            />
            <input
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              style={{ width: "100%", padding: 8, marginBottom: 10, borderRadius: 5 }}
            />
            <input
              type="password"
              name="password"
              placeholder={editId ? "New Password (optional)" : "Password"}
              value={formData.password}
              onChange={handleChange}
              style={{ width: "100%", padding: 8, marginBottom: 10, borderRadius: 5 }}
            />

            <div style={{ marginBottom: 10 }}>
              <p style={{ marginBottom: 5 }}>Select Roles:</p>
              {Array.isArray(roles) && roles.length > 0 ? (
                roles.map((role) => (
                  <label key={role.role_id} style={{ display: "block", marginBottom: 5 }}>
                    <input
                      type="checkbox"
                      name="selectedRoles"
                      value={role.role_id}
                      checked={formData.selectedRoles.includes(role.role_id)}
                      onChange={handleChange}
                      style={{ marginRight: 6 }}
                    />
                    {role.name}
                  </label>
                ))
              ) : (
                <p style={{ color: "#666" }}>No roles available</p>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                style={{
                  padding: "8px 14px",
                  backgroundColor: "#4f46e5",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                }}
                onClick={handleSubmit}
              >
                {editId ? "Update" : "Save"}
              </button>
              <button
                style={{
                  padding: "8px 14px",
                  marginLeft: 10,
                  backgroundColor: "#ddd",
                  border: "none",
                  borderRadius: 6,
                }}
                onClick={resetForm}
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

export default Users;
