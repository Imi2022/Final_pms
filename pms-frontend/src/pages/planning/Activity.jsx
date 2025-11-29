import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";

function Activities() {
  const {
    projects,
    setProjects,
    activities,
    setActivities,
    addActivity,
    updateActivity,
    deleteActivity,
  } = useContext(DataContext);

  const [formData, setFormData] = useState({
    project_id: "",
    activity_name: "",
    start_date: "",
    end_date: "",
    status: "pending",
    weight: 1,
  });

  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const resetForm = () => {
    setFormData({
      project_id: "",
      activity_name: "",
      start_date: "",
      end_date: "",
      status: "pending",
      weight: 1,
    });
    setEditId(null);
    setShowForm(false);
  };

  const calculateProjectStatus = (project_id, updatedActivities) => {
    const projectActivities = updatedActivities.filter(
      (a) => Number(a.project_id) === Number(project_id)
    );

    if (!projectActivities.length) return "pending";

    const totalWeight = projectActivities.reduce(
      (sum, a) => sum + (a.weight || 0),
      0
    );
    const completedWeight = projectActivities
      .filter((a) => a.status === "completed")
      .reduce((sum, a) => sum + (a.weight || 0), 0);

    const completionPercent =
      totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

    if (completionPercent === 0) return "pending";
    if (completionPercent < 100) return "in-progress";
    return "completed";
  };

  const updateProjectStatus = (project_id, updatedActivities) => {
    const newStatus = calculateProjectStatus(project_id, updatedActivities);
    setProjects((prevProjects) =>
      prevProjects.map((p) =>
        p.project_id === project_id ? { ...p, status: newStatus } : p
      )
    );
  };

  const handleAdd = async () => {
    if (!formData.project_id || !formData.activity_name)
      return alert("Project and Activity Name are required!");

    const result = await addActivity({
      ...formData,
      project_id: Number(formData.project_id),
    });

    if (result.success) {
      const newActivities = [...activities, result.data];
      setActivities(newActivities);
      updateProjectStatus(result.data.project_id, newActivities);
      resetForm();
    } else {
      alert(result.error);
    }
  };

  const handleUpdate = async () => {
    if (!formData.activity_name) return alert("Activity Name required!");

    const result = await updateActivity(editId, {
      ...formData,
      project_id: Number(formData.project_id),
    });

    if (result.success) {
      const updatedActivities = activities.map((a) =>
        a.activity_id === editId ? result.data : a
      );
      setActivities(updatedActivities);
      updateProjectStatus(result.data.project_id, updatedActivities);
      resetForm();
    } else {
      alert(result.error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this activity?"))
      return;

    const result = await deleteActivity(id);
    if (result.success) {
      const updatedActivities = activities.filter((a) => a.activity_id !== id);
      setActivities(updatedActivities);

      const deletedActivity = activities.find((a) => a.activity_id === id);
      if (deletedActivity)
        updateProjectStatus(deletedActivity.project_id, updatedActivities);
    } else {
      alert(result.error);
    }
  };

  const handleEdit = (activity) => {
    setFormData({
      project_id: activity.project_id?.toString() || "",
      activity_name: activity.activity_name || "",
      start_date: activity.start_date?.split("T")[0] || "",
      end_date: activity.end_date?.split("T")[0] || "",
      status: activity.status || "pending",
      weight: activity.weight || 1,
    });
    setEditId(activity.activity_id);
    setShowForm(true);
  };

  // ===========================
  // ✓ DONE BUTTON FUNCTION
  // ===========================
  const handleDone = async (activity) => {
    if (!window.confirm("Mark this activity as COMPLETED?")) return;

    const result = await updateActivity(activity.activity_id, {
      ...activity,
      status: "completed",
    });

    if (result.success) {
      const updatedActivities = activities.map((a) =>
        a.activity_id === activity.activity_id ? result.data : a
      );
      setActivities(updatedActivities);
      updateProjectStatus(activity.project_id, updatedActivities);
    } else {
      alert(result.error);
    }
  };

  // ===========================
  // ✓ UNDO FUNCTION
  // ===========================
  const handleUndo = async (activity) => {
    if (!window.confirm("Undo completion and revert to pending?")) return;

    const result = await updateActivity(activity.activity_id, {
      ...activity,
      status: "pending",
    });

    if (result.success) {
      const updatedActivities = activities.map((a) =>
        a.activity_id === activity.activity_id ? result.data : a
      );
      setActivities(updatedActivities);
      updateProjectStatus(activity.project_id, updatedActivities);
    } else {
      alert(result.error);
    }
  };

  // ===========================
  // ✓ STATUS BADGE COLORS
  // ===========================
  const renderStatusBadge = (status) => {
    let background = "#999";

    if (status === "pending") background = "#f4c542";       // Yellow
    if (status === "in-progress") background = "#007bff";   // Blue
    if (status === "completed") background = "#28a745";     // Green

    return (
      <span style={{ ...styles.statusBadge, backgroundColor: background }}>
        {status}
      </span>
    );
  };

  const getProjectTitle = (project_id) => {
    const project = projects.find((p) => p.project_id === Number(project_id));
    return project?.title || "-";
  };

  // ===========================
  // Styles
  // ===========================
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
    },
    input: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc" },
    select: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc" },
    buttonPrimary: {
      padding: "10px 18px",
      borderRadius: "6px",
      border: "none",
      backgroundColor: "#007bff",
      color: "#fff",
      cursor: "pointer",
      fontWeight: "bold",
    },
    buttonGreen: {
      padding: "10px 18px",
      borderRadius: "6px",
      border: "none",
      backgroundColor: "#28a745",
      color: "#fff",
      cursor: "pointer",
      fontWeight: "bold",
    },
    buttonWarning: {
      padding: "10px 18px",
      borderRadius: "6px",
      border: "none",
      backgroundColor: "#ff9800",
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
    table: { width: "100%", borderCollapse: "collapse", marginTop: "20px" },
    th: { padding: "12px", backgroundColor: "#f2f2f2", borderBottom: "2px solid #ddd" },
    td: { padding: "10px", borderBottom: "1px solid #ddd" },
    actionButtons: { display: "flex", gap: "8px" },

    // ✓ STATUS BADGES
    statusBadge: {
      padding: "6px 12px",
      borderRadius: "6px",
      color: "#fff",
      fontWeight: "bold",
      display: "inline-block",
      textTransform: "capitalize",
    },
  };

  return (
    <div style={{ padding: "20px" }}>
      <h3>Activities</h3>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
        <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>
          + Add Activity
        </button>
      </div>

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.sidebar}>
            <h3>{editId ? "Edit Activity" : "Add New Activity"}</h3>

            <select style={styles.select} name="project_id" value={formData.project_id} onChange={handleChange}>
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.project_id} value={p.project_id}>
                  {p.title}
                </option>
              ))}
            </select>

            <input style={styles.input} name="activity_name" placeholder="Activity Name" value={formData.activity_name} onChange={handleChange} />
            <input style={styles.input} type="date" name="start_date" value={formData.start_date} onChange={handleChange} />
            <input style={styles.input} type="date" name="end_date" value={formData.end_date} onChange={handleChange} />

            <label>Status:</label>
            <select style={styles.select} name="status" value={formData.status} onChange={handleChange}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <label>Weight:</label>
            <input style={styles.input} type="number" name="weight" value={formData.weight} onChange={handleChange} min="1" />

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              {editId ? (
                <button style={styles.buttonPrimary} onClick={handleUpdate}>
                  Update
                </button>
              ) : (
                <button style={styles.buttonPrimary} onClick={handleAdd}>
                  Save
                </button>
              )}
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
            <th style={styles.th}>Project</th>
            <th style={styles.th}>Activity</th>
            <th style={styles.th}>Start Date</th>
            <th style={styles.th}>End Date</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Weight</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {activities.length > 0 ? (
            activities.map((a) => (
              <tr key={a.activity_id}>
                <td style={styles.td}>{getProjectTitle(a.project_id)}</td>
                <td style={styles.td}>{a.activity_name}</td>
                <td style={styles.td}>{a.start_date?.split("T")[0]}</td>
                <td style={styles.td}>{a.end_date?.split("T")[0]}</td>

                {/* STATUS BADGE */}
                <td style={styles.td}>{renderStatusBadge(a.status)}</td>

                <td style={styles.td}>{a.weight}</td>

                <td style={styles.td}>
                  <div style={styles.actionButtons}>

                    <button style={styles.buttonPrimary} onClick={() => handleEdit(a)}>
                      Edit
                    </button>

                    {a.status !== "completed" ? (
                      <button style={styles.buttonGreen} onClick={() => handleDone(a)}>
                        Done
                      </button>
                    ) : (
                      <button style={styles.buttonWarning} onClick={() => handleUndo(a)}>
                        Undo
                      </button>
                    )}

                    <button style={styles.buttonDanger} onClick={() => handleDelete(a.activity_id)}>
                      Delete
                    </button>

                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td style={styles.td} colSpan="7">
                No activities found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Activities;
