// Dashboard.jsx
import React, { useContext, useMemo, useState } from "react";
import { DataContext } from "../context/DataContext";
import { Link } from "react-router-dom";
import { Button } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import InteractiveGantt from "../components/InteractiveGantt";
import AdvancedGantt from "../components/AdvancedGantt";

import {
  RadialBarChart,
  RadialBar,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { FaProjectDiagram, FaTasks, FaClipboardList, FaUsers, FaSun, FaMoon } from "react-icons/fa";

import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  createTheme,
  ThemeProvider,
  styled,
} from "@mui/material";

// ========================
// Styled Table Cell for Dark Mode
// ========================
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  color: theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

// -----------------------------
// Utility helpers
// -----------------------------
const safeLower = (s = "") => String(s).toLowerCase();
const isoOrNull = (d) => {
  if (!d) return null;
  // Accept strings or Date objects — convert to ISO date-ish string (YYYY-MM-DD)
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return null;
  return dt.toISOString().slice(0, 10);
};

// Deterministic unique id for DOM / Gantt usage:
// ensures no collision between project-level activity/task ids across projects.
const uniqueId = (prefix, rawId, projectId) => `${prefix}-${String(rawId ?? "x")}-${String(projectId ?? "p")}`;

// -----------------------------
// Dashboard component
// -----------------------------
export default function Dashboard() {
  const { projects = [], activities = [], tasks = [], users = [], darkMode, toggleTheme } =
    useContext(DataContext);
  const [search, setSearch] = useState("");

  // theme (keeps your existing palette choices)
  const theme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: { main: "#1976d2" },
      secondary: { main: "#f59e0b" },
    },
    typography: {
      allVariants: {
        color: darkMode ? "#fff" : "#000",
      },
    },
  });

  // -----------------------------
  // Memoized filtered projects
  // -----------------------------
  const filteredProjects = useMemo(() => {
    const term = safeLower(search);
    if (!term) return projects;
    return projects.filter((p) => safeLower(p.title).includes(term));
  }, [projects, search]);

  // -----------------------------
  // Normalize items for a project
  // Returns activities first (type: 'activity'), then tasks (type: 'task')
  // Each normalized item includes:
  //  - type ('activity'|'task')
  //  - name
  //  - start, end (ISO date string or null)
  //  - activity_id / task_id
  //  - status, weight
  // -----------------------------
  const getProjectItemsNormalized = (projectId) => {
    // activities
    const projectActivities = activities
      .filter((a) => a.project_id === projectId)
      .map((a) => ({
        type: "activity",
        activity_id: a.activity_id,
        name: a.activity_name || `Activity ${a.activity_id}`,
        start: isoOrNull(a.start_date),
        end: isoOrNull(a.end_date),
        status: a.status ?? "pending",
        weight: a.weight ?? 1,
        __raw: a,
      }));

    // tasks
    const projectTasks = tasks
      .filter((t) => t.project_id === projectId)
      .map((t) => ({
        type: "task",
        task_id: t.task_id,
        activity_id: t.activity_id ?? null,
        name: t.title || `Task ${t.task_id}`,
        start: isoOrNull(t.start_date || t.created_at),
        end: isoOrNull(t.end_date || t.updated_at),
        status: t.status ?? "todo",
        weight: t.weight ?? 0,
        __raw: t,
      }));

    return [...projectActivities, ...projectTasks];
  };

  // -----------------------------
  // Map normalized items into Gantt-friendly items
  // Ensures stable unique ids and parent references
  // -----------------------------
  const normalizeForGantt = (projectId, rawItems = []) =>
    rawItems.map((item) => {
      if (item.type === "activity") {
        return {
          id: uniqueId("activity", item.activity_id ?? item.__raw?.activity_id ?? item.id, projectId),
          name: item.name,
          start: item.start,
          end: item.end,
          type: "activity",
          activity_id: item.activity_id,
          __raw: item.__raw,
        };
      }

      // task
      const parentActivity = item.activity_id;
      return {
        id: uniqueId("task", item.task_id ?? item.__raw?.task_id ?? item.id, projectId),
        parent: parentActivity ? uniqueId("activity", parentActivity, projectId) : undefined,
        name: item.name,
        start: item.start,
        end: item.end,
        type: "task",
        task_id: item.task_id,
        activity_id: item.activity_id,
        __raw: item.__raw,
      };
    });

  // -----------------------------
  // calculateProjectCompletion - Uses normalized items, weighted by `weight`
  // If weights are zero/absent, falls back to completed-count %
  // -----------------------------
  const calculateProjectCompletion = (projectId) => {
    const items = getProjectItemsNormalized(projectId);
    if (!items.length) return 0;

    let totalWeight = 0;
    let completedWeight = 0;

    items.forEach((it) => {
      const w = Number(it.weight) || 0;
      totalWeight += w;
      const isDone = ["completed", "done"].includes(String(it.status || "").toLowerCase());
      if (isDone) completedWeight += w;
    });

    if (totalWeight === 0) {
      // fallback: completed count / items count
      const completedCount = items.filter((i) => ["completed", "done"].includes(String(i.status || "").toLowerCase())).length;
      return Math.round((completedCount / items.length) * 100) || 0;
    }

    return Math.min(100, Math.max(0, Math.round((completedWeight / totalWeight) * 100)));
  };

  // -----------------------------
  // Counts and chart data (memoized)
  // -----------------------------
  const counts = useMemo(() => {
    return {
      projects: filteredProjects.length,
      activities: activities.filter((a) => filteredProjects.some((p) => p.project_id === a.project_id)).length,
      tasks: tasks.filter((t) => filteredProjects.some((p) => p.project_id === t.project_id)).length,
      users: users?.length || 0,
    };
  }, [filteredProjects, activities, tasks, users]);

  const chartData = useMemo(
    () =>
      filteredProjects.map((p) => ({
        name: p.title,
        progress: calculateProjectCompletion(p.project_id),
        status: calculateProjectCompletion(p.project_id) === 100 ? "completed" : "in progress",
      })),
    [filteredProjects, activities, tasks]
  );

  const getStatusColor = (status) => {
    const map = {
      completed: "#4caf50",
      "in progress": "#ff9800",
      delayed: "#f44336",
    };
    return map[status?.toLowerCase()] || theme.palette.text.primary;
  };

  // -----------------------------
  // Precompute projects -> normalized items & gantt items
  // This avoids repeating the same normalization for both Gantt components and table.
  // -----------------------------
  const projectsWithItems = useMemo(() => {
    return filteredProjects.map((p) => {
      const normalized = getProjectItemsNormalized(p.project_id); // activities then tasks
      const ganttItems = normalizeForGantt(p.project_id, normalized);
      return {
        ...p,
        normalizedItems: normalized,
        ganttItems,
        progress: calculateProjectCompletion(p.project_id),
      };
    });
  }, [filteredProjects, activities, tasks]);

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          padding: "20px",
          maxWidth: "1600px",
          margin: "0 auto",
        minHeight: "auto",
          display: "flex",
          flexDirection: "column",
          background: theme.palette.background.default,
        }}
      >
        {/* Dark Mode Toggle */}
        <div
          style={{ display: "flex", justifyContent: "flex-end", marginBottom: "5px", cursor: "pointer" }}
        >
          {darkMode ? (
            <FaSun size={24} color="#FFD700" onClick={toggleTheme} title="Switch to Light Mode" />
          ) : (
            <FaMoon size={24} color="#4B5563" onClick={toggleTheme} title="Switch to Dark Mode" />
          )}
        </div>



<div
  style={{
    display: "flex",
    gap: "12px",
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
{/* NEW DASHBOARD BUTTON */}
  <Button
    component={Link}
    to="/dashboard"
    variant="contained"
    color="secondary"
    startIcon={<FaProjectDiagram />}
    sx={{
      borderRadius: "8px",
      paddingX: "20px",
      fontWeight: "bold",
      textTransform: "none",
       background: "rgba(1, 20, 1, 1)",
        color: "#eef1eeff",
    }}
  >
    Dashboard
  </Button>
  
  <Button
    component={Link}
    to="/task-dashboard"
    variant="contained"
    color="success"
    startIcon={<FaClipboardList />}
    sx={{
      borderRadius: "8px",
      paddingX: "20px",
      fontWeight: "bold",
      textTransform: "none",
        background: "#F59E0B",
        color: "#010f01ff",
    }}
  >
    Tasks Dashboard
  
  </Button>


  <Button
    component={Link}
    to="/activity-dashboard"   // ✅ FIXED route
    variant="contained"
    color="primary"
    startIcon={<FaTasks />}
    sx={{
      borderRadius: "8px",
      paddingX: "20px",
      fontWeight: "bold",
      textTransform: "none",
    }}
  >
    Activity Dashboard
  </Button>


  <Button
    component={Link}
    to="/financial-dashboard"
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
   Financial dashboard
  </Button>
</div>




        {/* Search Bar */}
        <div style={{ display: "flex", marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "250px",
              padding: "8px 12px",
              borderRadius: "8px 0 0 8px",
              border: "1px solid #ccc",
              fontSize: "14px",
              background: darkMode ? "#2c2c2c" : "#fff",
              color: darkMode ? "#fff" : "#000",
            }}
          />
          <button
            onClick={() => setSearch(search)}
            style={{
              padding: "8px 14px",
              backgroundColor: "#1976d2",
              color: "#fff",
              border: "1px solid #1976d2",
              borderRadius: "0 8px 8px 0",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>

        {/* Title */}
        
        {/* Swiper */}
        <div style={{ overflow: "hidden", borderRadius: "8px", marginBottom: "20px" }}>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000 }}
            spaceBetween={20}
            slidesPerView={1}
          >
            {chartData.length ? (
              chartData.map((project, idx) => (
                <SwiperSlide
                  key={`chart-${idx}`}
                  style={{
                    background: darkMode ? "#1e1e1e" : "#1976d2",
                    color: "#fff",
                    padding: "30px",
                    textAlign: "center",
                    borderRadius: "8px",
                  }}
                >
                  <Typography variant="h5">
                    {project.name}: {project.progress}%
                  </Typography>
                  <Typography>Status: {project.status}</Typography>
                </SwiperSlide>
              ))
            ) : (
              <SwiperSlide
                style={{
                  background: darkMode ? "#1e1e1e" : "#444",
                  color: "#fff",
                  padding: "20px",
                  textAlign: "center",
                  borderRadius: "8px",
                }}
              >
                <Typography variant="h6">No projects match your search.</Typography>
                <Typography variant="body2">Try a different keyword.</Typography>
              </SwiperSlide>
            )}
          </Swiper>
        </div>

        {/* Summary Cards */}
        <Grid container spacing={{ xs: 1, sm: 3, md: 4 }} marginBottom={4}>
          {[
            { label: "Total Projects", value: counts.projects, icon: <FaProjectDiagram size={30} />, color: "#2563EB" },
            { label: "Total Activities", value: counts.activities, icon: <FaTasks size={30} />, color: "#10B981" },
            { label: "Total Tasks", value: counts.tasks, icon: <FaClipboardList size={30} />, color: "#F59E0B" },
            { label: "Total Users", value: counts.users, icon: <FaUsers size={30} />, color: "#EF4444" },
              { label: "Total client", value: counts.users, icon: <FaUsers size={30} />, color: "#2e0fdbff" },
          ].map((item, idx) => (
            <Grid item xs={12} sm={6} md={3} key={`summary-${idx}`}>
              <Card
                sx={{
                  background: darkMode ? "#1e1e1e" : "#fff",
                  color: theme.palette.text.primary,
                  textAlign: "center",
                  py: 3,
                  px: 2,
                  borderTop: `5px solid ${item.color}`,
                  borderRadius: 2,
                  boxShadow: darkMode
                    ? "0 2px 6px rgba(0,0,0,0.5)"
                    : "0 2px 6px rgba(0,0,0,0.1)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: darkMode
                      ? "0 4px 12px rgba(0,0,0,0.7)"
                      : "0 4px 12px rgba(0,0,0,0.2)",
                  },
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div style={{ color: item.color, marginBottom: 1 }}>{item.icon}</div>
                <Typography variant="h6">{item.label}</Typography>
                <Typography variant="h4">{item.value}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Gantt responsive */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: "wrap", // stack on small screens
            width: "100%", // full width of parent
          }}
        >
          {/* Project Timelines - InteractiveGantt */}
          <Card
            sx={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: darkMode ? "#969393ff" : "#f7f7f7ef",
              flex: 5,
              minWidth: 400,
              width: "100%",
              padding: 1,
              gap: 2,
            }}
          >
      

            <CardContent sx={{ height: "100%", paddingTop: 2 }}>
              <InteractiveGantt
                projects={projectsWithItems.map((p) => ({
                  ...p,
                  items: p.ganttItems,
                  progress: p.progress,
                }))}
                darkMode={darkMode}
              />
            </CardContent>
          </Card>
        </Box>

   {/* Activities Table */}
        <Card style={{ background: darkMode ? "#1e1e1e" : "#fff" }}>
          <CardContent>
            <Typography variant="h6">Activities by Project</Typography>

            {projects.map((project) => {
              const projectActivities = activities.filter(
                (a) => a.project_id === project.project_id
              );

              return (
                <div key={project.project_id} style={{ marginBottom: "30px" }}>
                  <Typography
                    variant="subtitle1"
                    style={{
                      fontWeight: "bold",
                      marginTop: "15px",
                      color: darkMode ? "#4FC3F7" : "#1976d2",
                    }}
                  >
                    {project.title} ({projectActivities.length} Activities)
                  </Typography>

                  <div style={{ overflowX: "auto" }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          {["Activity Name", "Project", "Status", "Start Date", "End Date"].map(
                            (col) => (
                              <StyledTableCell key={col}>{col}</StyledTableCell>
                            )
                          )}
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {projectActivities.length === 0 ? (
                          <TableRow>
                            <StyledTableCell colSpan={5} style={{ textAlign: "center", color: "#bbb" }}>
                              No activities found.
                            </StyledTableCell>
                          </TableRow>
                        ) : (
                          projectActivities.map((a) => (
                            <TableRow
                              key={a.activity_id}
                              style={{ background: darkMode ? "#2c2c2c" : "#fff" }}
                            >
                              <StyledTableCell>{a.activity_name}</StyledTableCell>
                              <StyledTableCell>{project.title}</StyledTableCell>
                              <StyledTableCell style={{ color: getStatusColor(a.status) }}>
                                {a.status}
                              </StyledTableCell>
                              <StyledTableCell>{a.start_date}</StyledTableCell>
                              <StyledTableCell>{a.end_date}</StyledTableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </ThemeProvider>
  );
}
