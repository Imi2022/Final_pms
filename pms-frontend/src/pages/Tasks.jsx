import React, { useState, useEffect, useContext } from "react";
import { useLocation } from "react-router-dom";
import { DataContext } from "../context/DataContext";

const ROLES = {
  ADMIN: "Admin",
  PROJECT_MANAGER: "Project Manager",
  USER: "User",
};

function Tasks() {
  const {
    users,
    projects,
    activities,
    fetchActivities,
    currentUser,
    tasks,
    setTasks,
    fetchTasks,
  } = useContext(DataContext);

  const [taskData, setTaskData] = useState({
    title: "",
    project_id: "",
    activity_id: "",
    status: "todo",
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filteredProject, setFilteredProject] = useState(null);
  const [activitiesList, setActivitiesList] = useState([]);
  const [assignModal, setAssignModal] = useState({ open: false, taskId: null, assignedUsers: [] });

  const location = useLocation();
  const API_URL = "http://localhost:5000/api/tasks";

  if (!currentUser) return <p>Loading...</p>;

  // Fetch activities on mount
  useEffect(() => {
    if (activities.length === 0) fetchActivities();
  }, [activities, fetchActivities]);

  // Initialize filtered project from URL params or default
  useEffect(() => {
    if (projects.length === 0) return;
    const params = new URLSearchParams(location.search);
    const projectId = params.get("project_id");
    if (projectId) {
      const selected = projects.find(p => String(p.project_id) === String(projectId));
      if (selected) setFilteredProject(Number(selected.project_id));
    } else {
      setFilteredProject(Number(projects[0].project_id));
    }
  }, [location.search, projects]);

  // Update activities list whenever filteredProject or activities change
  useEffect(() => {
    if (filteredProject && activities.length > 0) {
      const filtered = activities.filter(a => Number(a.project_id) === Number(filteredProject));
      setActivitiesList(filtered);

      // Reset activity selection if it's invalid
      setTaskData(prev => ({
        ...prev,
        project_id: filteredProject || "",
        activity_id: filtered.some(a => a.activity_id === prev.activity_id) ? prev.activity_id : "",
      }));
    } else {
      setActivitiesList([]);
      setTaskData(prev => ({ ...prev, activity_id: "" }));
    }
  }, [filteredProject, activities]);

  // Auto-select first activity when opening form
  useEffect(() => {
    if (showForm && activitiesList.length > 0 && !taskData.activity_id) {
      setTaskData(prev => ({ ...prev, activity_id: activitiesList[0].activity_id }));
    }
  }, [showForm, activitiesList]);

  // ==============================
  // CRUD OPERATIONS
  // ==============================
  const handleChange = e => setTaskData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const addTask = async () => {
    if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role))
      return alert("You are not allowed to add tasks.");
    if (!taskData.title || !taskData.project_id || !taskData.activity_id)
      return alert("Title, Project, and Activity are required!");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...taskData,
          project_id: Number(taskData.project_id),
          activity_id: Number(taskData.activity_id),
        }),
      });

      const newTask = await response.json();
      setTasks(prev => [...prev, newTask]);
      resetForm();
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  const editTask = task => {
    if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role))
      return alert("You are not allowed to edit tasks.");
    setTaskData({
      title: task.title,
      project_id: task.project_id,
      activity_id: task.activity_id,
      status: task.status,
    });
    setEditId(task.task_id);
    setFilteredProject(task.project_id);
    setShowForm(true);
  };

  const updateTask = async () => {
    try {
      const response = await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...taskData,
          project_id: Number(taskData.project_id),
          activity_id: Number(taskData.activity_id),
        }),
      });

      const updatedTask = await response.json();
      setTasks(prev => prev.map(t => (t.task_id === editId ? updatedTask : t)));
      resetForm();
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const deleteTask = async id => {
    if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role))
      return alert("You are not allowed to delete tasks.");
    if (!window.confirm("Delete this task?")) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const resetForm = () => {
    setTaskData({ title: "", project_id: filteredProject || "", activity_id: "", status: "todo" });
    setEditId(null);
    setShowForm(false);
  };

  // ==============================
  // ASSIGNMENT HANDLERS
  // ==============================
  const openAssignModal = task => {
    setAssignModal({
      open: true,
      taskId: task.task_id,
      assignedUsers: task.assigned_to?.map(u => u.user_id) || [],
    });
  };

  const handleAssignChange = e => {
    const selectedUsers = Array.from(e.target.options)
      .filter(opt => opt.selected)
      .map(opt => Number(opt.value));
    setAssignModal(prev => ({ ...prev, assignedUsers: selectedUsers }));
  };

  const saveAssignments = async () => {
    try {
      await fetch(`${API_URL}/${assignModal.taskId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_ids: assignModal.assignedUsers }),
      });
      fetchTasks();
      setAssignModal({ open: false, taskId: null, assignedUsers: [] });
    } catch (err) {
      console.error("Failed to assign users:", err);
    }
  };

  // ==============================
  // VISIBLE TASKS
  // ==============================
  const visibleTasks = tasks.filter(t =>
    [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role)
      ? filteredProject
        ? Number(t.project_id) === Number(filteredProject)
        : true
      : t.assigned_to?.some(u => u.user_id === currentUser.id) &&
        (!filteredProject || Number(t.project_id) === Number(filteredProject))
  );

  // ==============================
  // RENDER
  // ==============================
  const styles = {
    buttonPrimary: { padding: "8px 16px", borderRadius: "6px", border: "none", backgroundColor: "#4CAF50", color: "#fff", cursor: "pointer", fontWeight: "bold" },
    buttonDanger: { padding: "8px 16px", borderRadius: "6px", border: "none", backgroundColor: "#f44336", color: "#fff", cursor: "pointer", fontWeight: "bold" },
    table: { width: "100%", borderCollapse: "collapse", backgroundColor: "#fff", borderRadius: "10px", overflow: "hidden" },
    th: { padding: "10px", backgroundColor: "#f4f4f4", textAlign: "left" },
    td: { padding: "10px", borderTop: "1px solid #ddd" },
    actionButtons: { display: "flex", gap: "8px" },
    modal: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
    modalContent: { backgroundColor: "#fff", padding: "25px", borderRadius: "10px", width: "350px", display: "flex", flexDirection: "column", gap: "12px" },
    input: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" },
    select: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px", backgroundColor: "#fff" },
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "13px" }}>
        <h1>Tasks </h1>
        {[ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role) && (
          <button style={styles.buttonPrimary} onClick={() => setShowForm(true)}>+ Add Task</button>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3>{editId ? "Update Task" : "Add New Task"}</h3>
            <input style={styles.input} name="title" placeholder="Task Title" value={taskData.title} onChange={handleChange} />
            <select
              style={styles.select}
              name="project_id"
              value={taskData.project_id}
              onChange={e => {
                const projectId = Number(e.target.value);
                setFilteredProject(projectId);
                setTaskData(prev => ({ ...prev, project_id: projectId, activity_id: "" }));
              }}
            >
              <option value="">Select Project</option>
              {projects.map(p => <option key={p.project_id} value={p.project_id}>{p.title}</option>)}
            </select>
            <select
              style={styles.select}
              name="activity_id"
              value={taskData.activity_id}
              onChange={handleChange}
            >
              <option value="">Select Activity</option>
              {activitiesList.map(a => <option key={a.activity_id} value={a.activity_id}>{a.activity_name}</option>)}
            </select>
            <select style={styles.select} name="status" value={taskData.status} onChange={handleChange}>
              <option value="todo">Todo</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              {editId ? <button style={styles.buttonPrimary} onClick={updateTask}>Update</button> : <button style={styles.buttonPrimary} onClick={addTask}>Add</button>}
              <button style={styles.buttonDanger} onClick={resetForm}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Task Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Title</th>
            <th style={styles.th}>Project</th>
            <th style={styles.th}>Activity</th>
            <th style={styles.th}>Assigned To</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleTasks.length > 0 ? visibleTasks.map(t => {
            const project = projects.find(p => p.project_id === Number(t.project_id));
            const activity = activities.find(a => a.activity_id === Number(t.activity_id));
            return (
              <tr key={t.task_id}>
                <td style={styles.td}>{t.title}</td>
                <td style={styles.td}>{project?.title}</td>
                <td style={styles.td}>{activity?.activity_name}</td>
                <td style={styles.td}>
                  {t.assigned_to?.map(u => `${u.name} (${users.find(us => us.id === u.user_id)?.role})`).join(", ") || "-"}
                </td>
                <td style={styles.td}>{t.status}</td>
                <td style={styles.td}>
                  <div style={styles.actionButtons}>
                    <button style={styles.buttonPrimary} onClick={() => editTask(t)}>Edit</button>
                    <button style={styles.buttonPrimary} onClick={() => openAssignModal(t)}>Assign Users</button>
                    <button style={styles.buttonDanger} onClick={() => deleteTask(t.task_id)}>Delete</button>
                  </div>
                </td>
              </tr>
            );
          }) : (
            <tr><td colSpan="6" style={{ textAlign: "left", padding: "15px" }}>No tasks {filteredProject ? "for this project" : "available"}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Tasks;
