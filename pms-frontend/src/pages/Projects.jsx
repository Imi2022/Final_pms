import React, { useContext, useState, useEffect, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { Edit, Trash2, Info } from "lucide-react";

function Projects() {
  const {
    projects = [],
    activities = [],
    users = [],
    fetchProjects,
    addProject,
    updateProject,
    deleteProject,
    addActivity,
    updateActivity,
    deleteActivity,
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

  // Activity states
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
      const projectActivities = getActivitiesForProject(p.project_id);

      const totalWeight = projectActivities.reduce((sum, a) => sum + (Number(a.weight) || 0), 0);
      const completedWeight = projectActivities
        .filter((a) => (a.status || "").toLowerCase() === "completed")
        .reduce((sum, a) => sum + (Number(a.weight) || 0), 0);

      const completion_percent = Math.min(Math.round((completedWeight / 100) * 100), 100);

      let status = "pending";
      let color = "#9CA3AF";
      if (completion_percent === 100) {
        status = "completed";
        color = "#10B981";
      } else if (completion_percent > 0) {
        status = "in-progress";
        color = "#2563EB";
      }

      return { ...p, completion_percent, status, statusColor: color };
    });
  }, [projects, activities]);

  const indexOfLastProject = currentPage * itemsPerPage;
  const indexOfFirstProject = indexOfLastProject - itemsPerPage;
  const currentProjects = updatedProjects.slice(indexOfFirstProject, indexOfLastProject);
  const totalPages = Math.max(1, Math.ceil(updatedProjects.length / itemsPerPage));

  // ---------------- Project Handlers ----------------
  const handleChange = (e) => setProjectForm({ ...projectForm, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!projectForm.title || !projectForm.manager) return alert("Title and Manager are required!");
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

  const toggleDetail = (project_id) => setShowDetailId((prev) => (prev === project_id ? null : project_id));

  // ---------------- Activity Handlers ----------------
  const handleActivityChange = (e) => setActivityForm({ ...activityForm, [e.target.name]: e.target.value });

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
    if (window.confirm("Are you sure to delete this activity?")) await deleteActivity(activity_id);
  };

  // ---------------- JSX ----------------
  return (
    <div style={{ padding: "24px", fontFamily: "'Inter', sans-serif", background: "#f9fafb" }}>
      {/* Header + Add Project */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h2 style={{ fontSize: "1.75rem", fontWeight: "600", color: "#111827" }}>Projects</h2>
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "10px 18px",
            backgroundColor: "#4F46E5",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: "500",
            cursor: "pointer",
            transition: "background 0.2s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#4338ca")}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#4F46E5")}
        >
          + Add Project
        </button>
      </div>

      {/* Project Form Modal */}
      {showForm && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.3)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999
        }}>
          <div style={{ background: "#fff", padding: "30px", borderRadius: "10px", width: "400px", boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
            <h3 style={{ marginBottom: "20px", fontSize: "1.25rem", fontWeight: "600" }}>{editingProject ? "Edit Project" : "Add New Project"}</h3>
            <input type="text" name="title" placeholder="Project Title" value={projectForm.title} onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <select name="manager" value={projectForm.manager} onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }}>
              <option value="">Select Manager</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
            </select>
            <input type="date" name="start_date" value={projectForm.start_date} onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <input type="date" name="end_date" value={projectForm.end_date} onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "20px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={handleSave} style={{ flex: 1, background: "#4F46E5", color: "#fff", borderRadius: "6px", padding: "10px", fontWeight: "500", cursor: "pointer" }}>Save</button>
              <button onClick={resetForm} style={{ flex: 1, background: "#E5E7EB", color: "#111827", borderRadius: "6px", padding: "10px", fontWeight: "500", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Projects Table */}
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 8px" }}>
        <thead>
          <tr style={{ background: "#4F46E5", color: "#fff", textAlign: "left" }}>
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
              <tr key={p.project_id} style={{
                background: "#fff", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "8px", display: "table-row", transition: "transform 0.2s", cursor: "pointer"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.005)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              >
                <td style={{ padding: "12px 16px" }}>{p.title}</td>
                <td style={{ padding: "12px 16px" }}>{users.find((u) => Number(u.id) === Number(p.manager))?.full_name || "-"}</td>
                <td style={{ padding: "12px 16px" }}>{p.start_date || "-"}</td>
                <td style={{ padding: "12px 16px" }}>{p.end_date || "-"}</td>
                <td style={{ padding: "12px 16px", fontWeight: "600", color: p.statusColor }}>{prettifyStatus(p.status)}</td>
                <td style={{ padding: "12px 16px", minWidth: "140px" }}>
                  <div style={{ position: "relative", height: "16px", borderRadius: "8px", background: "#E5E7EB" }}>
                    <div style={{
                      width: `${p.completion_percent ?? 0}%`,
                      height: "100%",
                      background: p.statusColor,
                      borderRadius: p.completion_percent === 100 ? "8px" : "8px 0 0 8px",
                      transition: "width 0.3s ease"
                    }} />
                    <span style={{
                      position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
                      fontSize: "10px", fontWeight: "600",
                      color: p.completion_percent > 15 ? "#fff" : "#111827",
                      lineHeight: "16px"
                    }}>{p.completion_percent ?? 0}%</span>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", display: "flex", gap: "8px" }}>
                  <button onClick={() => handleEdit(p)} style={{ color: "#2563EB", border: "none", background: "none", cursor: "pointer" }} title="Edit"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(p.project_id)} style={{ color: "#DC2626", border: "none", background: "none", cursor: "pointer" }} title="Delete"><Trash2 size={18} /></button>
                  <button onClick={() => toggleDetail(p.project_id)} style={{ color: "#10B981", border: "none", background: "none", cursor: "pointer" }} title="Details"><Info size={18} /></button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="7" style={{ textAlign: "center", padding: "16px", color: "#6B7280" }}>No projects found.</td></tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {updatedProjects.length > itemsPerPage && (
        <div style={{ marginTop: "24px", display: "flex", justifyContent: "center", gap: "12px", alignItems: "center" }}>
          <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            style={{
              padding: "8px 12px", borderRadius: "6px", border: "none", cursor: currentPage === 1 ? "not-allowed" : "pointer",
              background: currentPage === 1 ? "#E5E7EB" : "#4F46E5", color: currentPage === 1 ? "#9CA3AF" : "#fff"
            }}>Previous</button>
          <span style={{ fontWeight: "500", color: "#111827" }}>Page {currentPage} of {totalPages}</span>
          <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            style={{
              padding: "8px 12px", borderRadius: "6px", border: "none", cursor: currentPage === totalPages ? "not-allowed" : "pointer",
              background: currentPage === totalPages ? "#E5E7EB" : "#4F46E5", color: currentPage === totalPages ? "#9CA3AF" : "#fff"
            }}>Next</button>
        </div>
      )}

      {/* Project Detail Modal */}
      {showDetailId && (
        <>
          <div onClick={() => setShowDetailId(null)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.3)", zIndex: 999 }} />
          <div style={{
            position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            background: "#fff", padding: "24px", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            zIndex: 1000, width: "400px", maxHeight: "70vh", overflowY: "auto"
          }}>
            <h3 style={{ marginBottom: "16px", fontWeight: "600", fontSize: "1.25rem" }}>Activities for Project: {projects.find((p) => p.project_id === showDetailId)?.title || ""}</h3>

            <button onClick={() => openActivityForm(showDetailId)}
              style={{ marginBottom: "12px", padding: "6px 12px", background: "#4F46E5", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}>+ Add Activity</button>

            {getActivitiesForProject(showDetailId).length > 0 ? (
              <ul style={{ paddingLeft: "16px", marginBottom: "12px" }}>
                {getActivitiesForProject(showDetailId).map((a) => (
                  <li key={a.activity_id} style={{ marginBottom: "6px" }}>
                    {a.activity_name} – {prettifyStatus(a.status)} ({a.weight || 0} weight)
                    <button onClick={() => openActivityForm(showDetailId, a)} style={{ marginLeft: "8px", cursor: "pointer", color: "#2563EB", border: "none", background: "none" }}>Edit</button>
                    <button onClick={() => handleDeleteActivity(a.activity_id)} style={{ marginLeft: "4px", cursor: "pointer", color: "#DC2626", border: "none", background: "none" }}>Delete</button>
                  </li>
                ))}
              </ul>
            ) : <p style={{ marginBottom: "12px", color: "#6B7280" }}>No activities found.</p>}

            <button onClick={() => setShowDetailId(null)} style={{
              padding: "10px 16px", background: "#4F46E5", color: "#fff", border: "none", borderRadius: "6px",
              cursor: "pointer", width: "100%", fontWeight: "500"
            }}>Close</button>
          </div>
        </>
      )}

      {/* Activity Form Modal */}
      {showActivityForm && (
        <>
          <div onClick={() => setShowActivityForm(false)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.3)", zIndex: 999 }} />
          <div style={{
            position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            background: "#fff", padding: "24px", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            zIndex: 1000, width: "400px"
          }}>
            <h3 style={{ marginBottom: "16px", fontWeight: "600", fontSize: "1.25rem" }}>{editingActivity ? "Edit Activity" : "Add Activity"}</h3>
            <input type="text" name="activity_name" placeholder="Activity Name" value={activityForm.activity_name} onChange={handleActivityChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <input type="number" name="weight" placeholder="Weight" value={activityForm.weight} onChange={handleActivityChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <select name="status" value={activityForm.status} onChange={handleActivityChange}
              style={{ width: "100%", padding: "10px", marginBottom: "20px", borderRadius: "6px", border: "1px solid #ccc" }}>
              <option value="pending">Pending</option>
              <option value="in-progress">In-Progress</option>
              <option value="completed">Completed</option>
            </select>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={handleSaveActivity} style={{ flex: 1, background: "#4F46E5", color: "#fff", borderRadius: "6px", padding: "10px", fontWeight: "500", cursor: "pointer" }}>Save</button>
              <button onClick={() => setShowActivityForm(false)} style={{ flex: 1, background: "#E5E7EB", color: "#111827", borderRadius: "6px", padding: "10px", fontWeight: "500", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Projects;
