// StretchGoals.jsx
import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api/stretch-goals";

const STATUS_OPTIONS = ["Planned", "in-Progress", "Completed"];

function StretchGoals() {
    const [goals, setGoals] = useState([]);
    const [formData, setFormData] = useState({ name: "", icon: "" });
    const [editId, setEditId] = useState(null);

    // ==========================
    // Fetch all stretch goals
    // ==========================
    const fetchGoals = async () => {
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            setGoals(data);
        } catch (err) {
            console.error("Error fetching stretch goals:", err);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    // ==========================
    // Handle input changes
    // ==========================
    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    // ==========================
    // Add or Update goal
    // ==========================
    const handleSubmit = async () => {
        if (!formData.name) return alert("Name is required");

        try {
            if (editId) {
                // Update existing goal
                await fetch(`${API_URL}/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                });
            } else {
                // Add new goal
                await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                });
            }
            setFormData({ name: "", icon: "" });
            setEditId(null);
            fetchGoals();
        } catch (err) {
            console.error("Error saving goal:", err);
        }
    };

    // ==========================
    // Edit goal
    // ==========================
    const editGoal = (goal) => {
        setFormData({ name: goal.name, icon: goal.icon });
        setEditId(goal.id);
    };

    // ==========================
    // Delete goal
    // ==========================
    const deleteGoal = async (id) => {
        if (!window.confirm("Delete this stretch goal?")) return;
        try {
            await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            fetchGoals();
        } catch (err) {
            console.error("Error deleting goal:", err);
        }
    };

    // ==========================
    // Change status
    // ==========================
    const changeStatus = async (goalId, status) => {
        try {
            await fetch(`${API_URL}/${goalId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            fetchGoals();
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    // ==========================
    // Render
    // ==========================
    return (
        <div style={{ padding: "20px" }}>
            <h2>Stretch Goals</h2>

            {/* Add/Edit Form */}
            <div style={{ marginBottom: "20px", display: "flex", gap: "10px" }}>
                <input
                    type="text"
                    name="name"
                    placeholder="Goal Name"
                    value={formData.name}
                    onChange={handleChange}
                    style={{ padding: "8px", flex: 1 }}
                />
                <input
                    type="text"
                    name="icon"
                    placeholder="Icon (e.g., 📊)"
                    value={formData.icon}
                    onChange={handleChange}
                    style={{ padding: "8px", width: "80px" }}
                />
                <button onClick={handleSubmit} style={{ padding: "8px 16px" }}>
                    {editId ? "Update" : "Add"}
                </button>
                {editId && (
                    <button
                        onClick={() => {
                            setFormData({ name: "", icon: "" });
                            setEditId(null);
                        }}
                        style={{ padding: "8px 16px", backgroundColor: "#f44336", color: "#fff" }}
                    >
                        Cancel
                    </button>
                )}
            </div>

            {/* Stretch Goals Table */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                    <tr>
                        <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Icon</th>
                        <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Name</th>
                        <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Status</th>
                        <th style={{ borderBottom: "1px solid #ccc", padding: "8px" }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {goals.map((goal) => (
                        <tr key={goal.id}>
                            <td style={{ padding: "8px", textAlign: "center" }}>{goal.icon || "—"}</td>
                            <td style={{ padding: "8px" }}>{goal.name}</td>
                            <td style={{ padding: "8px" }}>
                                <select
                                    value={goal.status}
                                    onChange={(e) => changeStatus(goal.id, e.target.value)}
                                >
                                    {STATUS_OPTIONS.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </td>
                            <td style={{ padding: "8px", display: "flex", gap: "8px" }}>
                                <button onClick={() => editGoal(goal)}>Edit</button>
                                <button
                                    onClick={() => deleteGoal(goal.id)}
                                    style={{ backgroundColor: "#f44336", color: "#fff" }}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    {goals.length === 0 && (
                        <tr>
                            <td colSpan="4" style={{ padding: "8px", textAlign: "center" }}>
                                No stretch goals yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default StretchGoals;
