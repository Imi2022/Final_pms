import React, { useContext, useState, useEffect, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { Edit, Trash2, Info } from "lucide-react";
import { Link } from "react-router-dom";


function Projects({ overrideList = null }) {
  const {
    projects = [],
    activities = [],
    tasks = [],
    users = [],
    fetchProjects,
    addProject,
    updateProject,
    deleteProject,
    addActivity,
    updateActivity,
    deleteActivity,
    darkMode,
  } = useContext(DataContext);

  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: "",
    manager: "",
    start_date: "",
    end_date: "",
  });

  const [showDetailId, setShowDetailId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [activityForm, setActivityForm] = useState({
    activity_name: "",
    weight: "",
    status: "pending",
    project_id: null,
  });
  const [editingActivity, setEditingActivity] = useState(null);
  const [showActivityForm, setShowActivityForm] = useState(false);

  useEffect(() => {
    if (typeof fetchProjects === "function") fetchProjects();
  }, [fetchProjects]);

  const prettifyStatus = (s) => {
    if (!s) return "";
    return s.replace("-", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getActivitiesForProject = (project_id) =>
    activities.filter((a) => Number(a.project_id) === Number(project_id));

  const updatedProjects = useMemo(() => {
    return projects.map((p) => {
      const projectActivities = activities.filter(
        (a) => Number(a.project_id) === Number(p.project_id)
      );
      const projectTasks = tasks.filter((t) => Number(t.project_id) === Number(p.project_id));

      const completedWeight =
        projectActivities
          .filter((a) => (a.status || "").toLowerCase() === "completed")
          .reduce((sum, a) => sum + (Number(a.weight) || 1), 0) +
        projectTasks
          .filter((t) => (t.status || "").toLowerCase() === "completed")
          .reduce((sum, t) => sum + (Number(t.weight) || 1), 0);

      const completion_percent = Math.min(completedWeight, 100);

      let status = "pending";
      let color = "#9CA3AF";
      if (completion_percent >= 100) {
        status = "completed";
        color = "#10B981";
      } else if (completion_percent > 0) {
        status = "in-progress";
        color = "#2563EB";
      }

      return { ...p, completion_percent, status, statusColor: color };
    });
  }, [projects, activities, tasks]);

 // 🔥 Filter based on overrideList (pending / in-progress / completed)
let filteredProjects = updatedProjects;

if (overrideList === "pending") {
  filteredProjects = updatedProjects.filter(p => p.status === "pending");
}
if (overrideList === "in-progress") {
  filteredProjects = updatedProjects.filter(p => p.status === "in-progress");
}
if (overrideList === "completed") {
  filteredProjects = updatedProjects.filter(p => p.status === "completed");
}

// Pagination based on the filtered list
const indexOfLastProject = currentPage * itemsPerPage;
const indexOfFirstProject = indexOfLastProject - itemsPerPage;
const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);
const totalPages = Math.max(1, Math.ceil(filteredProjects.length / itemsPerPage));


  // ---------------- Project Handlers ----------------
  const handleChange = (e) => setProjectForm({ ...projectForm, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!projectForm.title || !projectForm.manager)
      return alert("Title and Manager are required!");
    try {
      const payload = { ...projectForm, manager: parseInt(projectForm.manager, 10) };
      if (editingProject) await updateProject(editingProject.project_id, payload);
      else await addProject(payload);
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Failed to save project");
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title || "",
      manager: project.manager || "",
      start_date: project.start_date || "",
      end_date: project.end_date || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this project?")) await deleteProject(id);
  };

  const resetForm = () => {
    setProjectForm({ title: "", manager: "", start_date: "", end_date: "" });
    setEditingProject(null);
    setShowForm(false);
  };

  const toggleDetail = (project_id) =>
    setShowDetailId((prev) => (prev === project_id ? null : project_id));

  // ---------------- Activity Handlers ----------------
  const handleActivityChange = (e) =>
    setActivityForm({ ...activityForm, [e.target.name]: e.target.value });

  const openActivityForm = (project_id, activity = null) => {
    setEditingActivity(activity);
    setActivityForm({
      activity_name: activity?.activity_name || "",
      weight: activity?.weight || "",
      status: activity?.status || "pending",
      project_id,
    });
    setShowActivityForm(true);
  };

  const handleSaveActivity = async () => {
    if (!activityForm.activity_name || !activityForm.weight)
      return alert("Activity name and weight are required!");
    const payload = { ...activityForm, weight: Number(activityForm.weight) };
    try {
      if (editingActivity) await updateActivity(editingActivity.activity_id, payload);
      else await addActivity(payload);
      setShowActivityForm(false);
      setEditingActivity(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteActivity = async (activity_id) => {
    if (window.confirm("Are you sure to delete this activity?"))
      await deleteActivity(activity_id);
  };

  // ---------------- JSX ----------------
  return (

<div
  style={{
    padding: "24px",
    fontFamily: "'Inter', sans-serif",
    background: darkMode ? "#121212" : "#f9fafb",
    color: darkMode ? "#fff" : "#111827",
  }}
>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",   // Left + Right separation
      alignItems: "center",
      marginBottom: "10px",
      padding: "18px",
      border: "2px solid",
      borderColor: darkMode ? "#444" : "#d1d1d1",
      borderRadius: "12px",
      background: darkMode ? "#1f1f1f" : "#f8f8f8",
      boxShadow: darkMode
        ? "0px 2px 6px rgba(0,0,0,0.4)"
        : "0px 2px 6px rgba(0,0,0,0.1)",
    }}
  >
    {/* LEFT: Navigation Buttons */}
    <div style={{ display: "flex", gap: "10px" }}>
       <Link
        to="/projects"
        style={{
          padding: "10px 16px",
          background: "hsla(42, 100%, 2%, 1.00)",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        All Projects
      </Link>

      <Link
        to="/pending"
        style={{
          padding: "10px 16px",
          background: "#F59E0B",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        Pending
      </Link>

      <Link
        to="/in-progress"
        style={{
          padding: "10px 16px",
          background: "#2563EB",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        In Progress
      </Link>

      <Link
        to="/completed"
        style={{
          padding: "10px 16px",
          background: "#10B981",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        Completed
      </Link>
    </div>

    {/* RIGHT: Add Project */}
    <button
      onClick={() => setShowForm(true)}
      style={{
        padding: "10px 18px",
        backgroundColor: darkMode ? "#2563EB" : "#4F46E5",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        fontWeight: "500",
        cursor: "pointer",
      }}
    >
      + Add Project
    </button>
  </div>



      {/* Project Form Modal */}
      {showForm && (
        <div
          style={{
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
          }}
        >
          <div
            style={{
              background: darkMode ? "#1e1e1e" : "#fff",
              color: darkMode ? "#fff" : "#111827",
              padding: "30px",
              borderRadius: "10px",
              width: "400px",
              boxShadow: darkMode
                ? "0 4px 20px rgba(0,0,0,0.7)"
                : "0 4px 20px rgba(0,0,0,0.2)",
            }}
          >
            <h3 style={{ marginBottom: "20px", fontSize: "1.25rem", fontWeight: "600" }}>
              {editingProject ? "Edit Project" : "Add New Project"}
            </h3>
            <input
              type="text"
              name="title"
              placeholder="Project Title"
              value={projectForm.title}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "6px",
                border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                background: darkMode ? "#2c2c2c" : "#fff",
                color: darkMode ? "#fff" : "#111827",
              }}
            />
            <select
              name="manager"
              value={projectForm.manager}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "6px",
                border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                background: darkMode ? "#2c2c2c" : "#fff",
                color: darkMode ? "#fff" : "#111827",
              }}
            >
              <option value="">Select Manager</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name}
                </option>
              ))}
            </select>
            <input
              type="date"
              name="start_date"
              value={projectForm.start_date}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "6px",
                border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                background: darkMode ? "#2c2c2c" : "#fff",
                color: darkMode ? "#fff" : "#111827",
              }}
            />
            <input
              type="date"
              name="end_date"
              value={projectForm.end_date}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "20px",
                borderRadius: "6px",
                border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                background: darkMode ? "#2c2c2c" : "#fff",
                color: darkMode ? "#fff" : "#111827",
              }}
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleSave}
                style={{
                  flex: 1,
                  background: darkMode ? "#2563EB" : "#4F46E5",
                  color: "#fff",
                  borderRadius: "6px",
                  padding: "10px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                Save
              </button>
              <button
                onClick={resetForm}
                style={{
                  flex: 1,
                  background: darkMode ? "#374151" : "#E5E7EB",
                  color: darkMode ? "#fff" : "#111827",
                  borderRadius: "6px",
                  padding: "10px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
            
          </div>
        </div>
      )}

      {/* Projects Table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "separate",
          borderSpacing: "0 8px",
        }}
      >
        <thead>
          <tr style={{ background: darkMode ? "#1f2937" : "#4F46E5", color: "#fff", textAlign: "left" }}>
            <th style={{ padding: "12px 16px", borderRadius: "8px 8px 0 0" }}>Title</th>
            <th style={{ padding: "12px 16px" }}>Manager</th>
            <th style={{ padding: "12px 16px" }}>Start</th>
            <th style={{ padding: "12px 16px" }}>End</th>
            <th style={{ padding: "12px 16px" }}>Status</th>
            <th style={{ padding: "12px 16px" }}>Progress %</th>
            <th style={{ padding: "12px 16px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentProjects.length > 0 ? (
            currentProjects.map((p) => (
              <React.Fragment key={p.project_id}>
                <tr
                  style={{
                    background: darkMode ? "#1e1e1e" : "#fff",
                    color: darkMode ? "#fff" : "#111827",
                    borderRadius: "8px",
                    boxShadow: darkMode ? "0 1px 3px rgba(0,0,0,0.6)" : "0 1px 3px rgba(0,0,0,0.1)",
                    display: "table-row",
                    transition: "transform 0.2s",
                    cursor: "pointer",
                  }}
                >
                  <td style={{ padding: "12px 16px" }}>{p.title}</td>
                  <td style={{ padding: "12px 16px" }}>
                    {users.find((u) => Number(u.id) === Number(p.manager))?.full_name || "-"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{p.start_date || "-"}</td>
                  <td style={{ padding: "12px 16px" }}>{p.end_date || "-"}</td>
                  <td style={{ padding: "12px 16px", fontWeight: "600", color: p.statusColor }}>
                    {prettifyStatus(p.status)}
                  </td>
                  <td style={{ padding: "12px 16px", minWidth: "140px" }}>
                    <div
                      style={{
                        position: "relative",
                        height: "16px",
                        borderRadius: "8px",
                        background: darkMode ? "#374151" : "#E5E7EB",
                      }}
                    >
                      <div
                        style={{
                          width: `${p.completion_percent ?? 0}%`,
                          height: "100%",
                          background: p.statusColor,
                          borderRadius: p.completion_percent === 100 ? "8px" : "8px 0 0 8px",
                          transition: "width 0.3s ease",
                        }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          top: 0,
                          left: "50%",
                          transform: "translateX(-50%)",
                          fontSize: "10px",
                          fontWeight: "600",
                          color: p.completion_percent > 15 ? "#fff" : darkMode ? "#fff" : "#111827",
                          lineHeight: "16px",
                        }}
                      >
                        {p.completion_percent ?? 0}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleEdit(p)}
                        style={{ color: "#2563EB", border: "none", background: "none", cursor: "pointer" }}
                      >
                        <Edit size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(p.project_id)}
                        style={{ color: "#DC2626", border: "none", background: "none", cursor: "pointer" }}
                      >
                        <Trash2 size={18} />
                      </button>

                      <button
                        onClick={() => toggleDetail(p.project_id)}
                        style={{ color: "#10B981", border: "none", background: "none", cursor: "pointer" }}
                      >
                        <Info size={18} />
                      </button>
                    </div>
                  </td>
                </tr>

                {/* ---------------- Project Detail Overlay ---------------- */}
                {showDetailId === p.project_id && (
                  <div
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      background: "rgba(0,0,0,0.4)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      zIndex: 9999,
                      overflow: "auto",
                      padding: "24px",
                    }}
                    onClick={(e) => e.target === e.currentTarget && setShowDetailId(null)}
                  >
                    <div
                      style={{
                        width: "95%",
                        maxWidth: "900px",
                        background: darkMode ? "#1e1e1e" : "#fff",
                        color: darkMode ? "#fff" : "#111827",
                        borderRadius: "12px",
                        padding: "24px",
                        boxShadow: darkMode ? "0 8px 30px rgba(0,0,0,0.7)" : "0 8px 30px rgba(0,0,0,0.2)",
                        maxHeight: "90vh",
                        overflowY: "auto",
                        position: "relative",
                      }}
                    >
                      {/* Close Button */}
                      <button
                        onClick={() => setShowDetailId(null)}
                        style={{
                          position: "absolute",
                          top: "16px",
                          right: "16px",
                          background: "transparent",
                          border: "none",
                          color: darkMode ? "#fff" : "#111827",
                          fontSize: "1.5rem",
                          cursor: "pointer",
                        }}
                      >
                        ×
                      </button>

                      {/* Project Info */}
                      <h3 style={{ marginBottom: "12px", fontSize: "1.5rem" }}>{p.title}</h3>
                      <p>Manager: {users.find((u) => Number(u.id) === Number(p.manager))?.full_name}</p>
                      <p>Status: {prettifyStatus(p.status)} | Progress: {p.completion_percent}%</p>

                      {/* Activities and Tasks Side by Side */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", marginTop: "16px" }}>
                        {/* Activities */}
                        <div style={{ flex: 1, minWidth: "280px" }}>
                          <h4 style={{ marginBottom: "8px" }}>Activities</h4>
                          <ul style={{ maxHeight: "300px", overflowY: "auto", paddingLeft: "16px" }}>
                            {getActivitiesForProject(p.project_id).length > 0 ? (
                              getActivitiesForProject(p.project_id).map((a) => (
                                <li key={a.activity_id} style={{ marginBottom: "6px" }}>
                                  <strong>{a.activity_name}</strong> - {prettifyStatus(a.status)} - Weight:{" "}
                                  {a.weight}
                                  <button
                                    onClick={() => openActivityForm(p.project_id, a)}
                                    style={{
                                      marginLeft: "8px",
                                      cursor: "pointer",
                                      color: "#2563EB",
                                      background: "none",
                                      border: "none",
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteActivity(a.activity_id)}
                                    style={{
                                      marginLeft: "4px",
                                      cursor: "pointer",
                                      color: "#DC2626",
                                      background: "none",
                                      border: "none",
                                    }}
                                  >
                                    Delete
                                  </button>
                                </li>
                              ))
                            ) : (
                              <p style={{ color: darkMode ? "#9CA3AF" : "#6B7280" }}>No activities added</p>
                            )}
                          </ul>

                          {/* Add / Edit Activity Form */}
                          {showActivityForm && editingActivity?.project_id === p.project_id && (
                            <div style={{ marginTop: "12px" }}>
                              <input
                                type="text"
                                name="activity_name"
                                placeholder="Activity Name"
                                value={activityForm.activity_name}
                                onChange={handleActivityChange}
                                style={{
                                  width: "100%",
                                  padding: "8px",
                                  marginBottom: "6px",
                                  borderRadius: "6px",
                                  border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                                  background: darkMode ? "#2c2c2c" : "#fff",
                                  color: darkMode ? "#fff" : "#111827",
                                }}
                              />
                              <input
                                type="number"
                                name="weight"
                                placeholder="Weight"
                                value={activityForm.weight}
                                onChange={handleActivityChange}
                                style={{
                                  width: "100%",
                                  padding: "8px",
                                  marginBottom: "6px",
                                  borderRadius: "6px",
                                  border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                                  background: darkMode ? "#2c2c2c" : "#fff",
                                  color: darkMode ? "#fff" : "#111827",
                                }}
                              />
                              <select
                                name="status"
                                value={activityForm.status}
                                onChange={handleActivityChange}
                                style={{
                                  width: "100%",
                                  padding: "8px",
                                  marginBottom: "6px",
                                  borderRadius: "6px",
                                  border: darkMode ? "1px solid #374151" : "1px solid #ccc",
                                  background: darkMode ? "#2c2c2c" : "#fff",
                                  color: darkMode ? "#fff" : "#111827",
                                }}
                              >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                              </select>
                              <div style={{ display: "flex", gap: "8px" }}>
                                <button
                                  onClick={handleSaveActivity}
                                  style={{
                                    flex: 1,
                                    padding: "8px",
                                    background: "#4F46E5",
                                    color: "#fff",
                                    borderRadius: "6px",
                                    cursor: "pointer",
                                  }}
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setShowActivityForm(false)}
                                  style={{
                                    flex: 1,
                                    padding: "8px",
                                    background: "#E5E7EB",
                                    color: "#111827",
                                    borderRadius: "6px",
                                    cursor: "pointer",
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}

                          {!showActivityForm && (
                            <button
                              onClick={() => openActivityForm(p.project_id)}
                              style={{
                                marginTop: "12px",
                                padding: "8px 12px",
                                background: "#2563EB",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                              }}
                            >
                              + Add Activity
                            </button>
                          )}
                        </div>

                        {/* Tasks */}
                        <div style={{ flex: 1, minWidth: "280px" }}>
                          <h4 style={{ marginBottom: "8px" }}>Tasks</h4>
                          <ul style={{ maxHeight: "300px", overflowY: "auto", paddingLeft: "16px" }}>
                            {tasks.filter((t) => Number(t.project_id) === Number(p.project_id)).length > 0 ? (
                              tasks
                                .filter((t) => Number(t.project_id) === Number(p.project_id))
                                .map((t) => (
                                  <li key={t.task_id} style={{ marginBottom: "6px" }}>
                                    <strong>{t.title}</strong> - {prettifyStatus(t.status)} - Weight: {t.weight}
                                  </li>
                                ))
                            ) : (
                              <p style={{ color: darkMode ? "#9CA3AF" : "#6B7280" }}>No tasks added</p>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ padding: "16px", textAlign: "center", color: darkMode ? "#9CA3AF" : "#6B7280" }}>
                No projects available.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: "24px", gap: "8px" }}>
        <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>
          Prev
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Projects;
