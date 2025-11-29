// WeeklyPlan.jsx (Full Corrected with Icons: Edit, Delete, Done/Undo)

import React, { useContext, useState, useMemo } from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  TextField,
  FormControl,
  InputLabel,
  createTheme,
  ThemeProvider,
} from "@mui/material";
import { DataContext } from "../context/DataContext";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import UndoIcon from "@mui/icons-material/Undo";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

// ==========================
// MINI GANTT COMPONENT
// ==========================
const MiniGantt = ({ weeklyPlans = [], tasks = [], darkMode }) => {
  const maxWeek = useMemo(() => {
    return weeklyPlans.reduce((max, plan) => Math.max(max, plan.week || 1), 1);
  }, [weeklyPlans]);

  const weeks = Array.from({ length: maxWeek }, (_, i) => i + 1);

  const taskPlans = useMemo(() => {
    const result = {};
    weeklyPlans.forEach((plan) => {
      const task = tasks.find((t) => t.task_id === plan.task_id);
      if (!task) return;
      if (!result[task.task_id]) result[task.task_id] = { ...task, weeks: [] };
      result[task.task_id].weeks.push(plan.week);
    });
    return Object.values(result);
  }, [weeklyPlans, tasks]);

  return (
    <Box sx={{ my: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Weekly Gantt Overview
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "200px repeat(12, 1fr)",
          border: "1px solid #ccc",
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        <Box sx={{ background: "#1976d2", color: "#fff", p: 1 }}>Task</Box>
        {weeks.map((wk) => (
          <Box
            key={wk}
            sx={{
              background: "#e2e8f0",
              p: 1,
              borderLeft: "1px solid #ccc",
              textAlign: "center",
              fontWeight: "bold",
              color: darkMode ? "#000" : "#000",
            }}
          >
            W{wk}
          </Box>
        ))}

        {taskPlans.map((t) => (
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
            {weeks.map((wk) => (
              <Box
                key={wk}
                sx={{
                  height: "25px",
                  borderLeft: "1px solid #eee",
                  borderBottom: "1px solid #eee",
                  background: t.weeks.includes(wk)
                    ? "#38bdf8"
                    : darkMode
                    ? "#2c2c2c"
                    : "#f8fafc",
                }}
              />
            ))}
          </React.Fragment>
        ))}
      </Box>
    </Box>
  );
};

// ==========================
// WeeklyPlan Component
// ==========================
export default function WeeklyPlan() {
  const {
    tasks = [],
    projects = [],
    weeklyPlans = [],
    addWeeklyPlan,
    updateWeeklyPlan,
    deleteWeeklyPlan,
    darkMode,
    toggleTheme,
  } = useContext(DataContext);

  const [showModal, setShowModal] = useState(false);
  const [planForm, setPlanForm] = useState({
    id: null,
    project_id: "",
    task_id: "",
    week: 1,
    notes: "",
    hours: "",
  });

  const theme = createTheme({
    palette: { mode: darkMode ? "dark" : "light", primary: { main: "#1976d2" } },
    typography: { allVariants: { color: darkMode ? "#fff" : "#000" } },
  });

  const handleChange = (e) =>
    setPlanForm({ ...planForm, [e.target.name]: e.target.value });

  const handleProjectChange = (e) => {
    setPlanForm({ ...planForm, project_id: e.target.value, task_id: "" });
  };

  const filteredTasks = useMemo(() => {
    if (!planForm.project_id) return [];
    return tasks.filter((t) => t.project_id === planForm.project_id);
  }, [planForm.project_id, tasks]);

  const handleSave = async () => {
    if (!planForm.task_id) return alert("Select task");
    try {
      if (planForm.id) await updateWeeklyPlan(planForm.id, planForm);
      else await addWeeklyPlan(planForm);
      setShowModal(false);
      setPlanForm({ id: null, project_id: "", task_id: "", week: 1, notes: "", hours: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to save");
    }
  };

  const handleEdit = (plan) => {
    setPlanForm({ ...plan });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    await deleteWeeklyPlan(id);
  };

  const handleToggleDone = async (id) => {
    const plan = weeklyPlans.find((p) => p.id === id);
    if (!plan) return;
    try {
      await updateWeeklyPlan(id, { ...plan, completed: !plan.completed });
    } catch (err) {
      console.error(err);
      alert("Failed to update");
    }
  };

  const weeklyGrouped = useMemo(() => {
    const result = {};
    for (let i = 1; i <= 12; i++) result[i] = [];
    weeklyPlans.forEach((p) => {
      const t = tasks.find((t) => t.task_id === p.task_id);
      if (t) result[p.week]?.push({ ...p, task: t });
    });
    return result;
  }, [weeklyPlans, tasks]);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="">Weekly Task Plan</Typography>
          <Button onClick={toggleTheme} variant="contained">{darkMode ? "Light" : "Dark"}</Button>
        </Box>

        {/* Weekly Table */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#1976d2", color: "#fff" }}>
                  <th style={{ padding: 10 }}>Week</th>
                  <th style={{ padding: 10 }}>Task</th>
                  <th style={{ padding: 10 }}>Project</th>
                  <th style={{ padding: 10 }}>Notes</th>
                  <th style={{ padding: 10 }}>Hours</th>
                  <th style={{ padding: 10 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(weeklyGrouped).map((wk) =>
                  weeklyGrouped[wk].map((item) => {
                    const project = projects.find((p) => p.project_id === item.task.project_id);
                    return (
                      <tr key={item.id} style={{ borderBottom: "1px solid #ddd" }}>
                        <td style={{ padding: 10 }}>{wk}</td>
                        <td style={{ padding: 10 }}>{item.task.title}</td>
                        <td style={{ padding: 10 }}>{project?.title || "-"}</td>
                        <td style={{ padding: 10 }}>{item.notes}</td>
                        <td style={{ padding: 10 }}>{item.hours}</td>
                        <td style={{ padding: 10 }}>
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              onClick={() => handleToggleDone(item.id)}
                              color={item.completed ? "success" : "warning"}
                              size="small"
                              sx={{ minWidth: 32, padding: "4px" }}
                              title={item.completed ? "Completed" : "Mark as Done"}
                            >
                              {item.completed ? (
                                <CheckCircleIcon fontSize="small" />
                              ) : (
                                <UndoIcon fontSize="small" />
                              )}
                            </Button>

                            <Button
                              onClick={() => handleEdit(item)}
                              size="small"
                              sx={{ minWidth: 32, padding: "4px" }}
                              title="Edit"
                            >
                              <EditIcon fontSize="small" />
                            </Button>

                            <Button
                              onClick={() => handleDelete(item.id)}
                              color="error"
                              size="small"
                              sx={{ minWidth: 32, padding: "4px" }}
                              title="Delete"
                            >
                              <DeleteIcon fontSize="small" />
                            </Button>
                          </Box>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Add Weekly Plan Button */}
        <Button variant="contained" onClick={() => setShowModal(true)}>Add Weekly Plan</Button>

        {/* Modal */}
        {showModal && (
          <>
            <Box
              onClick={() => setShowModal(false)}
              sx={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 1200 }}
            />
            <Card
              sx={{ p: 3, width: 400, position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Typography variant="h6" sx={{ mb: 2 }}>
                {planForm.id ? "Edit Weekly Plan" : "Add Weekly Plan"}
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Project</InputLabel>
                <Select
                  name="project_id"
                  value={planForm.project_id || ""}
                  onChange={handleProjectChange}
                >
                  {projects.map((p) => <MenuItem key={p.project_id} value={p.project_id}>{p.title}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Task</InputLabel>
                <Select
                  name="task_id"
                  value={planForm.task_id || ""}
                  onChange={handleChange}
                  disabled={!planForm.project_id}
                >
                  {filteredTasks.map((t) => <MenuItem key={t.task_id} value={t.task_id}>{t.title}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Week</InputLabel>
                <Select name="week" value={planForm.week} onChange={handleChange}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((wk) => (
                    <MenuItem key={wk} value={wk}>{wk}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField fullWidth label="Notes" name="notes" value={planForm.notes} onChange={handleChange} sx={{ mb: 2 }} />
              <TextField fullWidth label="Hours" type="number" name="hours" value={planForm.hours} onChange={handleChange} sx={{ mb: 2 }} />

              <Box sx={{ display: "flex", gap: 2 }}>
                <Button variant="contained" fullWidth onClick={handleSave}>Save</Button>
                <Button variant="outlined" fullWidth onClick={() => setShowModal(false)}>Cancel</Button>
              </Box>
            </Card>
          </>
        )}
      </Box>
    </ThemeProvider>
  );
}
