// PermissionsComponent.jsx
// Usage: place this file in src/pages or src/components and import where needed.
// It talks to your backend endpoints at: {API_BASE}/api/permissions
// By default it reads API base from the following (first available):
// 1) `apiBase` prop passed to the component
// 2) Vite env variable `import.meta.env.VITE_API_URL` (recommended for Vite)
// 3) legacy Create React App `process.env.REACT_APP_API_URL` (only works when process exists)

import React, { useEffect, useState } from "react";

export default function Permissions({ apiBase: apiBaseProp = "" }) {
    // Avoid using `process` directly in the browser — some bundlers (Vite) don't define it.
    const envApi = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL)
        ? import.meta.env.VITE_API_URL
        : (typeof process !== "undefined" && process.env && process.env.REACT_APP_API_URL)
            ? process.env.REACT_APP_API_URL
            : "";

    const apiBase = apiBaseProp || envApi || ""; // final base URL
    const endpoint = (path = "") => `${apiBase}/api/permissions${path}`;

    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Form state (add)
    const [newName, setNewName] = useState("");
    const [saving, setSaving] = useState(false);

    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editSaving, setEditSaving] = useState(false);

    // Fetch permissions
    const fetchPermissions = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(endpoint());
            if (!res.ok) throw new Error(`Failed to load permissions (${res.status})`);
            const data = await res.json();
            setPermissions(data);
        } catch (err) {
            setError(err.message || "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPermissions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Add permission
    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return setError("Permission name is required");
        setSaving(true);
        setError(null);
        try {
            const res = await fetch(endpoint(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newName.trim() }),
            });
            if (res.status === 400) {
                const payload = await res.json();
                throw new Error(payload.error || "Validation failed");
            }
            if (!res.ok) throw new Error(`Create failed (${res.status})`);
            const created = await res.json();
            setPermissions((p) => [...p, created]);
            setNewName("");
        } catch (err) {
            setError(err.message || "Unknown error");
        } finally {
            setSaving(false);
        }
    };

    // Start edit
    const startEdit = (perm) => {
        setEditId(perm.id);
        setEditName(perm.permission_name || "");
        setIsEditing(true);
    };

    const cancelEdit = () => {
        setIsEditing(false);
        setEditId(null);
        setEditName("");
    };

    // Save edit
    const handleEditSave = async (e) => {
        e.preventDefault();
        if (!editName.trim()) return setError("Permission name is required");
        setEditSaving(true);
        setError(null);
        try {
            const res = await fetch(endpoint(`/${editId}`), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: editName.trim() }),
            });
            if (res.status === 400) {
                const payload = await res.json();
                throw new Error(payload.error || "Validation failed");
            }
            if (!res.ok) throw new Error(`Update failed (${res.status})`);
            const updated = await res.json();
            setPermissions((list) => list.map((p) => (p.id === updated.id ? updated : p)));
            cancelEdit();
        } catch (err) {
            setError(err.message || "Unknown error");
        } finally {
            setEditSaving(false);
        }
    };

    // Delete permission
    const handleDelete = async (id) => {
        const ok = window.confirm("Delete this permission? This cannot be undone.");
        if (!ok) return;
        setError(null);
        try {
            const res = await fetch(endpoint(`/${id}`), { method: "DELETE" });
            if (!res.ok) throw new Error(`Delete failed (${res.status})`);
            setPermissions((list) => list.filter((p) => p.id !== id));
        } catch (err) {
            setError(err.message || "Unknown error");
        }
    };

    return (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
            <h2 style={{ marginBottom: 8 }}>Permissions</h2>

            {/* Add form */}
            <form onSubmit={handleAdd} style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 6 }}>
                    Add Permission
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                    <input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Permission name"
                        style={{ flex: 1, padding: 8 }}
                        disabled={saving}
                    />
                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Add"}
                    </button>
                </div>
            </form>

            {/* Error */}
            {error && (
                <div style={{ color: "#b00020", marginBottom: 12 }}>{error}</div>
            )}

            {/* Loading */}
            {loading ? (
                <div>Loading permissions...</div>
            ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #ddd" }}>ID</th>
                            <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #ddd" }}>Name</th>
                            <th style={{ padding: 8, borderBottom: "1px solid #ddd" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {permissions.length === 0 && (
                            <tr>
                                <td colSpan={3} style={{ padding: 12 }}>No permissions found.</td>
                            </tr>
                        )}
                        {permissions.map((perm) => (
                            <tr key={perm.id}>
                                <td style={{ padding: 8, borderBottom: "1px solid #f1f1f1" }}>{perm.id}</td>
                                <td style={{ padding: 8, borderBottom: "1px solid #f1f1f1" }}>{perm.permission_name}</td>
                                <td style={{ padding: 8, borderBottom: "1px solid #f1f1f1" }}>
                                    <button onClick={() => startEdit(perm)} style={{ marginRight: 8 }}>
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(perm.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* Edit modal (simple) */}
            {isEditing && (
                <div
                    role="dialog"
                    aria-modal="true"
                    style={{
                        position: "fixed",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(0,0,0,0.35)",
                        padding: 16,
                    }}
                >
                    <div style={{ background: "white", padding: 16, width: 480, borderRadius: 6 }}>
                        <h3>Edit Permission</h3>
                        <form onSubmit={handleEditSave}>
                            <div style={{ marginBottom: 8 }}>
                                <label style={{ display: "block", marginBottom: 6 }}>Name</label>
                                <input
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    style={{ width: "100%", padding: 8 }}
                                    disabled={editSaving}
                                />
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                <button type="button" onClick={cancelEdit} disabled={editSaving}>
                                    Cancel
                                </button>
                                <button type="submit" disabled={editSaving}>
                                    {editSaving ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
