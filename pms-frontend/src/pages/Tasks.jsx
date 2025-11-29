import React, { useContext, useState } from "react";
import { DataContext } from "../context/DataContext";
import WeeklyPlan from "./WeeklyPlan";

import Button from "@mui/material/Button";
import { Link } from "react-router-dom";

import {
  FaClipboardList,
  FaEdit,
  FaTrash,
  FaUserPlus,
  FaCheck,
  FaUndo,
} from "react-icons/fa";

function Tasks() {
  const {
    projects = [],
    activities = [],
    users = [],
    tasks = [],
    addTask,
    updateTask,
    deleteTask,
    assignUsersToTask,
  } = useContext(DataContext);

  const [taskForm, setTaskForm] = useState({
    title: "",
    weight: "",
    status: "pending",
    project_id: "",
    activity_id: "",
    type: "",
    priority: "",
  });

  const [editingTask, setEditingTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [selectedUsers, setSelectedUsers] = useState([]);

  const handleChange = (e) =>
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });

  // SAVE TASK
  const handleSaveTask = async () => {
    if (!taskForm.title) return alert("Task title required!");
    if (!taskForm.priority) return alert("Please select a priority!");
    if (taskForm.type === "project" && taskForm.weight < 0)
      return alert("Weight cannot be negative!");

    const payload = {
      title: taskForm.title,
      status: taskForm.status,
      project_id:
        taskForm.type === "project"
          ? Number(taskForm.project_id)
          : activities.find(
              (a) => Number(a.activity_id) === Number(taskForm.activity_id)
            )?.project_id || null,
      activity_id:
        taskForm.type === "activity" ? Number(taskForm.activity_id) : null,
      weight: taskForm.type === "project" ? Number(taskForm.weight) || 0 : 0,
      priority: taskForm.priority,
    };

    try {
      if (editingTask) await updateTask(editingTask.task_id, payload);
      else await addTask(payload);
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Failed to save task");
    }
  };

  // EDIT
  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      weight: task.weight || "",
      status: task.status,
      project_id: task.project_id || "",
      activity_id: task.activity_id || "",
      type: task.activity_id ? "activity" : "project",
      priority: task.priority || "",
    });
    setShowForm(true);
  };

  // DELETE
  const handleDeleteTask = async (task_id) => {
    if (window.confirm("Delete this task?")) await deleteTask(task_id);
  };

  const resetForm = () => {
    setTaskForm({
      title: "",
      weight: "",
      status: "pending",
      project_id: "",
      activity_id: "",
      type: "",
      priority: "",
    });
    setEditingTask(null);
    setShowForm(false);
  };

  // ASSIGN USERS
  const openAssignUserModal = (task) => {
    setSelectedTask(task);
    setSelectedUsers(
      Array.isArray(task.assigned_to)
        ? task.assigned_to.map((u) => Number(u.id))
        : []
    );
    setShowAssignModal(true);
  };

  const handleAssignUser = async () => {
    if (selectedTask) {
      await assignUsersToTask(selectedTask.task_id, selectedUsers || []);
    }
    setShowAssignModal(false);
    setSelectedTask(null);
    setSelectedUsers([]);
  };

  // DONE / UNDO
  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    await updateTask(task.task_id, { status: newStatus });
  };

  return (
    <div
      style={{
        padding: "24px",
        fontFamily: "'Inter', sans-serif",
        background: "#f9fafb",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
         
         justifyContent: "flex-end", // Move elements to the right
         alignItems: "center",
         gap: "12px",
          marginBottom: "24px",
        }}
      >
     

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
          }}
        >
          + Add Task
        </button>

        <Button
          component={Link}
          to="/weekly-plan"
          variant="contained"
          color="success"
          startIcon={<FaClipboardList />}
          sx={{
            borderRadius: "8px",
            paddingX: "20px",
            fontWeight: "bold",
            textTransform: "none",
          }}
        >
          weekly-plan
        </Button>
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <>
          <div
            onClick={resetForm}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.3)",
              zIndex: 999,
            }}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              background: "#fff",
              padding: "24px",
              borderRadius: "10px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              width: "400px",
              zIndex: 1000,
            }}
          >
            <h3>{editingTask ? "Edit Task" : "Add Task"}</h3>

            {/* Task Type */}
            <select
              name="type"
              value={taskForm.type}
              onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
            >
              <option value="">Select Task Type</option>
              <option value="project">Project Task</option>
              <option value="activity">Activity Task</option>
            </select>

            {/* Project Task */}
            {taskForm.type === "project" && (
              <>
                <select
                  name="project_id"
                  value={taskForm.project_id}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginBottom: "10px",
                  }}
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.project_id} value={p.project_id}>
                      {p.title}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  name="weight"
                  placeholder="Weight"
                  value={taskForm.weight}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginBottom: "10px",
                  }}
                />
              </>
            )}

            {/* Activity Task */}
            {taskForm.type === "activity" && (
              <select
                name="activity_id"
                value={taskForm.activity_id}
                onChange={handleChange}
                style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
              >
                <option value="">Select Activity</option>
                {activities.map((a) => (
                  <option key={a.activity_id} value={a.activity_id}>
                    {a.activity_name} (
                    {projects.find((p) => p.project_id === a.project_id)?.title})
                  </option>
                ))}
              </select>
            )}

            {/* Task Inputs */}
            <input
              type="text"
              name="title"
              placeholder="Task Title"
              value={taskForm.title}
              onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <select
              name="status"
              value={taskForm.status}
              onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              name="priority"
              value={taskForm.priority}
              onChange={handleChange}
              style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
            >
              <option value="">Select Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            {/* Form Actions */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleSaveTask}
                style={{
                  flex: 1,
                  background: "#4F46E5",
                  color: "#fff",
                  padding: "10px",
                  borderRadius: "6px",
                }}
              >
                Save
              </button>
              <button
                onClick={resetForm}
                style={{
                  flex: 1,
                  background: "#E5E7EB",
                  color: "#111827",
                  padding: "10px",
                  borderRadius: "6px",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      {/* Tasks Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#4F46E5", color: "#fff" }}>
            <th style={{ padding: "12px" }}>Title</th>
            <th style={{ padding: "12px" }}>Project / Activity</th>
            <th style={{ padding: "12px" }}>Weight</th>
            <th style={{ padding: "12px" }}>Status</th>
            <th style={{ padding: "12px" }}>Priority</th>
            <th style={{ padding: "12px" }}>Assigned To</th>
            <th style={{ padding: "12px" }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {tasks.length > 0 ? (
            tasks.map((t) => {
              const project = projects.find(
                (p) => p.project_id === t.project_id
              );
              const activity = activities.find(
                (a) => a.activity_id === t.activity_id
              );

              return (
                <tr key={t.task_id} style={{ background: "#fff" }}>
                  <td style={{ padding: "12px" }}>{t.title}</td>

                  <td style={{ padding: "12px" }}>
                    {activity
                      ? `${activity.activity_name} (${project?.title})`
                      : project?.title}
                  </td>

                  <td style={{ padding: "12px" }}>{t.weight || "-"}</td>

                  <td style={{ padding: "12px" }}>{t.status}</td>

                  <td style={{ padding: "12px" }}>{t.priority || "-"}</td>

                  <td style={{ padding: "12px" }}>
                    {t.assigned_to?.length > 0
                      ? t.assigned_to.map((u) => u.full_name).join(", ")
                      : "-"}
                  </td>

                  {/* Updated ACTIONS with Icons */}
                  <td
                    style={{
                      padding: "12px",
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    <FaEdit
                      onClick={() => handleEditTask(t)}
                      style={{ cursor: "pointer", color: "#2563EB" }}
                      size={18}
                      title="Edit Task"
                    />

                    <FaTrash
                      onClick={() => handleDeleteTask(t.task_id)}
                      style={{ cursor: "pointer", color: "#DC2626" }}
                      size={18}
                      title="Delete Task"
                    />

                    <FaUserPlus
                      onClick={() => openAssignUserModal(t)}
                      style={{ cursor: "pointer", color: "#10B981" }}
                      size={18}
                      title="Assign User"
                    />

                    {t.status === "completed" ? (
                      <FaUndo
                        onClick={() => toggleTaskStatus(t)}
                        style={{ cursor: "pointer", color: "#F59E0B" }}
                        size={18}
                        title="Undo"
                      />
                    ) : (
                      <FaCheck
                        onClick={() => toggleTaskStatus(t)}
                        style={{ cursor: "pointer", color: "#16A34A" }}
                        size={18}
                        title="Mark as Done"
                      />
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: "center", padding: "12px" }}>
                No tasks found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Assign Users Modal */}
      {showAssignModal && (
        <>
          <div
            onClick={() => setShowAssignModal(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.3)",
            }}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              background: "#fff",
              padding: "24px",
              borderRadius: "10px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              width: "400px",
            }}
          >
            <h3 style={{ marginBottom: "8px" }}>Assign Users</h3>

            {/* CHECKBOX USER LIST */}
            <div
              style={{
                maxHeight: "220px",
                overflowY: "auto",
                marginBottom: "16px",
                padding: "8px",
                border: "1px solid #ddd",
                borderRadius: "8px",
              }}
            >
              {users.map((u) => {
                const isChecked = selectedUsers.includes(u.id);

                return (
                  <label
                    key={u.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8px 0",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        if (isChecked) {
                          setSelectedUsers(
                            selectedUsers.filter((id) => id !== u.id)
                          );
                        } else {
                          setSelectedUsers([...selectedUsers, u.id]);
                        }
                      }}
                    />
                    {u.full_name}
                  </label>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleAssignUser}
                style={{
                  flex: 1,
                  background: "#4F46E5",
                  color: "#fff",
                  padding: "10px",
                  borderRadius: "6px",
                }}
              >
                Assign
              </button>

              <button
                onClick={() => setShowAssignModal(false)}
                style={{
                  flex: 1,
                  background: "#E5E7EB",
                  color: "#111827",
                  padding: "10px",
                  borderRadius: "6px",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Tasks;
