import React, { useState, useEffect } from "react";

function Material() {
    const [materials, setMaterials] = useState([]);
    const [activities, setActivities] = useState([]); // store activities
    const [formData, setFormData] = useState({
        activity_id: "",
        resource_name: "",
        amount: "",
        specification: "",
        price: "",
    });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // Fetch all materials
    useEffect(() => {
        fetch("http://localhost:5000/api/materials")
            .then(res => res.json())
            .then(data => setMaterials(data))
            .catch(err => console.error("Error fetching materials:", err));
    }, []);

    // Fetch all activities for dropdown
    useEffect(() => {
        fetch("http://localhost:5000/api/activities")
            .then(res => res.json())
            .then(data => setActivities(data))
            .catch(err => console.error("Error fetching activities:", err));
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const addMaterial = async () => {
        if (!formData.activity_id) return alert("Please select an activity!");
        try {
            const res = await fetch("http://localhost:5000/api/materials", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (data.error) return alert(data.error);
            setMaterials([...materials, data]);
            resetForm();
        } catch (err) {
            console.error("Error adding material:", err);
        }
    };

    const updateMaterial = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/materials/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (data.error) return alert(data.error);
            setMaterials(materials.map((m) => (m.id === editId ? data : m)));
            resetForm();
        } catch (err) {
            console.error("Error updating material:", err);
        }
    };

    const deleteMaterial = async (id) => {
        if (!window.confirm("Are you sure you want to delete this material?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/materials/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.error) return alert(data.error);
            setMaterials(materials.filter((m) => m.id !== id));
        } catch (err) {
            console.error("Error deleting material:", err);
        }
    };

    const editMaterial = (m) => {
        setFormData({
            activity_id: m.activity_id,
            resource_name: m.resource_name,
            amount: m.amount,
            specification: m.specification,
            price: m.price,
        });
        setEditId(m.id);
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({ activity_id: "", resource_name: "", amount: "", specification: "", price: "" });
        setEditId(null);
        setShowForm(false);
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
        sidebar: {
            width: "380px",
            backgroundColor: "#fff",
            padding: "30px",
            borderRadius: "12px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            animation: "slideIn 0.3s ease",
        },
        input: {
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
        },
        select: {
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
            backgroundColor: "#fff",
        },
        buttonPrimary: {
            padding: "10px 18px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#007bff",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        buttonDanger: {
            padding: "10px 18px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#dc3545",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        buttonAdd: {
            backgroundColor: "#28a745",
            color: "#fff",
            padding: "10px 18px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
        },
        th: {
            padding: "12px",
            backgroundColor: "#f2f2f2",
            textAlign: "left",
            borderBottom: "2px solid #ddd",
        },
        td: {
            padding: "10px",
            borderBottom: "1px solid #ddd",
        },
        actionButtons: {
            display: "flex",
            gap: "8px",
        },
    };

    return (
        <div style={{ padding: "20px" }}>
            <span style={{ fontWeight: "bold", fontSize: "16px", justifyContent: "left", padding: "0 8px", color: "black" }}>Materials Management</span>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>+ Add Material</button>
            </div>

            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit Material" : "Add New Material"}</h3>

                        <select
                            style={styles.select}
                            name="activity_id"
                            value={formData.activity_id}
                            onChange={handleChange}
                        >
                            <option value="">Select Activity</option>
                            {activities.map(a => (
                                <option key={a.id} value={a.id}>{a.activity_name}</option>
                            ))}
                        </select>

                        <input style={styles.input} name="resource_name" placeholder="Resource Name" value={formData.resource_name} onChange={handleChange} />
                        <input style={styles.input} name="amount" type="number" placeholder="Amount" value={formData.amount} onChange={handleChange} />
                        <input style={styles.input} name="specification" placeholder="Specification" value={formData.specification} onChange={handleChange} />
                        <input style={styles.input} name="price" type="number" placeholder="Price" value={formData.price} onChange={handleChange} />

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.buttonPrimary} onClick={updateMaterial}>Update</button>
                            ) : (
                                <button style={styles.buttonPrimary} onClick={addMaterial}>Save</button>
                            )}
                            <button style={styles.buttonDanger} onClick={resetForm}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Activity</th>
                        <th style={styles.th}>Resource Name</th>
                        <th style={styles.th}>Amount</th>
                        <th style={styles.th}>Price</th>
                        <th style={styles.th}>Specification</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {materials.length > 0 ? (
                        materials.map((m) => (
                            <tr key={m.id}>
                                <td style={styles.td}>
                                    {activities.find(a => a.id === m.activity_id)?.activity_name || "N/A"}
                                </td>
                                <td style={styles.td}>{m.resource_name}</td>
                                <td style={styles.td}>{m.amount}</td>
                                <td style={styles.td}>{m.price}</td>
                                <td style={styles.td}>{m.specification}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button style={styles.buttonPrimary} onClick={() => editMaterial(m)}>Edit</button>
                                        <button style={styles.buttonDanger} onClick={() => deleteMaterial(m.id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" style={styles.td} align="left">No materials found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Material;
