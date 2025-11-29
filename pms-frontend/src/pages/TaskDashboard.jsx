// TaskDashboard.jsx
import React, { useContext, useState, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { Link } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  createTheme,
  ThemeProvider,
} from "@mui/material";

import { FaClipboardList, FaUserPlus } from "react-icons/fa";

// =========================
// MINI GANTT COMPONENT
// =========================
const MiniGantt = ({ tasks = [], weeklyPlans = [], darkMode }) => {
  const statusColor = {
    pending: "#cbd5e1",
    "in-progress": "#38bdf8",
    completed: "#4ade80",
  };

  const priorityBorder = {
    low: "rgba(0,0,0,0.25)",
    medium: "rgba(0,0,0,0.55)",
    high: "rgba(0,0,0,0.85)",
  };

  // All weeks dynamically, sorted
  const weeks = Array.from(new Set(weeklyPlans.map((p) => p.week))).sort(
    (a, b) => a - b
  );

  // Helper: get range for each task
  const getTaskRange = (task_id) => {
    const plans = weeklyPlans.filter((p) => p.task_id === task_id);
    if (!plans.length) return null;
    const startWeek = Math.min(...plans.map((p) => p.week));
    const endWeek = Math.max(...plans.map((p) => p.week));
    const notes = plans.map((p) => p.notes).join(", ");
    const hours = plans.reduce((acc, p) => acc + Number(p.hours || 0), 0);
    return { startWeek, endWeek, notes, hours };
  };

  return (
    <Box sx={{ my: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Weekly plan
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: `220px repeat(${weeks.length}, 1fr)`,
          border: "1px solid #ccc",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <Box sx={{ background: "#1976d2", color: "#fff", p: 1 }}>Task</Box>
        {weeks.map((w) => (
          <Box
            key={w}
            sx={{
              background: "#e2e8f0",
              p: 1,
              borderLeft: "1px solid #ccc",
              textAlign: "center",
              fontWeight: "bold",
              color: darkMode ? "#000" : "#000",
            }}
          >
            Week {w}
          </Box>
        ))}

        {/* Tasks */}
        {tasks.map((t) => {
          const range = getTaskRange(t.task_id);

          return (
            <React.Fragment key={t.task_id}>
              <Box
                sx={{
                  p: 1,
                  background: darkMode ? "#1e1e1e" : "#fff",
                  borderBottom: "1px solid #eee",
                  fontWeight: 500,
                }}
              >
                {t.title}
              </Box>

              {weeks.map((wk) => {
                const inRange = range && wk >= range.startWeek && wk <= range.endWeek;
                return (
                  <Box
                    key={wk}
                    sx={{
                      height: 30,
                      borderLeft: "1px solid #eee",
                      borderBottom: "1px solid #eee",
                      background: darkMode ? "#2c2c2c" : "#f8fafc",
                      position: "relative",
                    }}
                  >
                    {inRange && (
                      <Box
                        sx={{
                          width: "100%",
                          height: "100%",
                          background: statusColor[t.status] || "#ddd",
                          border: `2px solid ${
                            priorityBorder[t.priority] || "transparent"
                          }`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          color: darkMode ? "#fff" : "#000",
                        }}
                        title={`${t.title}\n${range.notes} (${range.hours} hrs)`}
                      >
                        {range.notes ? range.notes : ""}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
};

// =========================
// TASK DASHBOARD COMPONENT
// =========================
export default function TaskDashboard() {
  const {
    projects = [],
    activities = [],
    users = [],
    tasks = [],
    weeklyPlans = [],
    addTask,
    updateTask,
    deleteTask,
    assignUsersToTask,
    darkMode,
    toggleTheme,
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
  const [search, setSearch] = useState("");

  const theme = createTheme({
    palette: { mode: darkMode ? "dark" : "light", primary: { main: "#1976d2" } },
    typography: { allVariants: { color: darkMode ? "#fff" : "#000" } },
  });

  const handleChange = (e) =>
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });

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
  };

  const handleSaveTask = async () => {
    if (!taskForm.title) return alert("Task title required!");
    if (!taskForm.priority) return alert("Select a priority!");
    if (taskForm.type === "project" && Number(taskForm.weight) < 0)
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

  const filteredTasks = useMemo(() => {
    if (!search) return tasks;
    return tasks.filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ p: 3, maxWidth: 1450, mx: "auto", minHeight: "auto" }}>
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
          <Button onClick={toggleTheme} variant="contained">
            {darkMode ? "Light Mode" : "Dark Mode"}
          </Button>
        </Box>

        <Grid item xs={12} md={6} sx={{ mb: 2 }}>
          <Button
            variant="contained"
            color="secondary"
            component={Link}
            to="/dashboard"
            startIcon={<FaClipboardList />}
          >
            Return
          </Button>
        </Grid>

        <Box sx={{ display: "flex", mb: 2 }}>
          <TextField
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              width: 280,
              borderRadius: "8px 0 0 8px",
              background: darkMode ? "#2c2c2c" : "#fff",
              input: { color: darkMode ? "#fff" : "#000" },
            }}
          />
          <Button
            sx={{
              borderRadius: "0 8px 8px 0",
              backgroundColor: "#1976d2",
              color: "#fff",
            }}
          >
            Search
          </Button>
        </Box>

        {/* Mini Gantt */}
        <MiniGantt tasks={filteredTasks} weeklyPlans={weeklyPlans} darkMode={darkMode} />

        {/* Tasks Table */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#1976d2", color: "#fff" }}>
                  <th style={{ padding: 10 }}>Title</th>
                  <th style={{ padding: 10 }}>Project / Activity</th>
                  <th style={{ padding: 10 }}>Weight</th>
                  <th style={{ padding: 10 }}>Status</th>
                  <th style={{ padding: 10 }}>Priority</th>
                  <th style={{ padding: 10 }}>Assigned To</th>
                
                </tr>
              </thead>
              <tbody>
                {filteredTasks.length ? (
                  filteredTasks.map((t) => {
                    const project = projects.find((p) => p.project_id === t.project_id);
                    const activity = activities.find((a) => a.activity_id === t.activity_id);
                    return (
                      <tr key={t.task_id} style={{ background: darkMode ? "#1f1f1f" : "#fff" }}>
                        <td style={{ padding: 10 }}>{t.title}</td>
                        <td style={{ padding: 10 }}>
                          {activity ? `${activity.activity_name} (${project?.title})` : project?.title}
                        </td>
                        <td style={{ padding: 10 }}>{t.weight || "-"}</td>
                        <td style={{ padding: 10 }}>{t.status}</td>
                        <td style={{ padding: 10 }}>{t.priority || "-"}</td>
                        <td style={{ padding: 10 }}>
                          {t.assigned_to?.length ? t.assigned_to.map((u) => u.full_name).join(", ") : "-"}
                        </td>
                        
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: 12 }}>No tasks found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </Box>
    </ThemeProvider>
  );
}
