// ActivityDashboard.jsx
import React, { useContext, useMemo, useState } from "react";
import { DataContext } from "../context/DataContext";
import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  Typography,
  Grid,
  createTheme,
  ThemeProvider,
  Button,
} from "@mui/material";

import {
  FaTasks,
  FaFolderOpen,
  FaSun,
  FaMoon,
} from "react-icons/fa";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// =========================
// Small Helpers
// =========================
const safeLower = (s = "") => String(s).toLowerCase();
const isoOrNull = (d) => {
  if (!d) return null;
  const dt = d instanceof Date ? d : new Date(d);
  return isNaN(dt) ? null : dt.toISOString().slice(0, 10);
};

// =========================
// Progress Color Helper
// =========================
const getProgressColor = (progress) => {
  if (progress >= 75) return "#10B981"; // Green
  if (progress >= 50) return "#FBBF24"; // Yellow
  if (progress > 0) return "#F97316";   // Orange
  return "#EF4444";                     // Red for 0%
};

// =========================
// Activity Dashboard
// =========================
export default function ActivityDashboard() {
  const { projects, activities, tasks, darkMode, toggleTheme } =
    useContext(DataContext);

  const [search, setSearch] = useState("");

  const theme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: { main: "#1976d2" },
      success: { main: "#10B981" },
    },
    typography: {
      allVariants: { color: darkMode ? "#fff" : "#000" },
    },
  });

  // =========================
  // Filtered Activities
  // =========================
  const filteredActivities = useMemo(() => {
    const term = safeLower(search);
    if (!term) return activities;
    return activities.filter((a) =>
      safeLower(a.activity_name).includes(term)
    );
  }, [activities, search]);

  // =========================
  // Activity Progress Calculation
  // =========================
  const getActivityProgress = (activity_id) => {
    const relatedTasks = tasks.filter((t) => t.activity_id === activity_id);
    if (!relatedTasks.length) return 0;

    const total = relatedTasks.length;
    const completed = relatedTasks.filter((t) =>
      ["completed", "done"].includes(safeLower(t.status))
    ).length;

    return Math.round((completed / total) * 100);
  };

  // =========================
  // Group Activities by Project
  // =========================
  const activitiesPerProject = useMemo(() => {
    const grouped = {};

    projects.forEach((p) => {
      grouped[p.project_id] = {
        project_id: p.project_id,
        project_name: p.title,
        activities: [],
      };
    });

    activities.forEach((a) => {
      if (!grouped[a.project_id]) return;

      grouped[a.project_id].activities.push({
        activity_id: a.activity_id,
        activity_name: a.activity_name,
        start_date: isoOrNull(a.start_date),
        end_date: isoOrNull(a.end_date),
        progress: getActivityProgress(a.activity_id),
      });
    });

    return Object.values(grouped);
  }, [projects, activities, tasks]);

  // =========================
  // Render UI
  // =========================
  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          padding: "10px",
          maxWidth: "1400px",
          margin: "0 auto",
          minHeight: "auto",
        }}
      >
        {/* Dark Mode Toggle */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
          {darkMode ? (
            <FaSun size={24} color="#FFD700" style={{ cursor: "pointer" }} onClick={toggleTheme} />
          ) : (
            <FaMoon size={24} color="#555" style={{ cursor: "pointer" }} onClick={toggleTheme} />
          )}
        </div>

        {/* Return Button */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "20px",
            padding: "5px",
            border: "2px solid",
            borderColor: darkMode ? "#444" : "#d1d1d1",
            borderRadius: "12px",
            background: darkMode ? "#1f1f1f" : "#f8f8f8",
          }}
        >
          <Button
            component={Link}
            to="/activity-plan"
            variant="contained"
            color="primary"
            startIcon={<FaTasks />}
            sx={{
              borderRadius: "8px",
              paddingX: "10px",
              fontWeight: "bold",
              textTransform: "none",
            }}
          >
            Return
          </Button>
        </div>

        {/* Search Bar */}
        <div style={{ display: "flex", marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Search activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 250,
              padding: "8px",
              borderRadius: "8px 0 0 8px",
              border: "1px solid #ccc",
              background: darkMode ? "#2c2c2c" : "#fff",
              color: darkMode ? "#fff" : "#000",
            }}
          />
          <button
            style={{
              padding: "8px 14px",
              backgroundColor: "#1976d2",
              color: "#fff",
              borderRadius: "0 8px 8px 0",
            }}
          >
            Search
          </button>
        </div>

        {/* Title */}
        <Typography variant="h5" textAlign="left">
         <h3>Activities</h3> 
        </Typography>


{/* Plan vs Progress Chart */}
<Card style={{ marginTop: 30, padding: 20, textAlign: "Center" }}>
  <Typography variant="h6">Activity Plan vs Progress</Typography>

  <div style={{ width: "100%", height: 400 }}>
    <ResponsiveContainer>
      <BarChart
        layout="vertical"
        data={filteredActivities.map((a) => {
          const relatedTasks = tasks.filter((t) => t.activity_id === a.activity_id);
          const planned = relatedTasks.length;
          const progress = getActivityProgress(a.activity_id);
          return {
            name: a.activity_name,
            planned,
            progress: progress > 0 ? progress : 0.5, // Ensure minimum bar width
          };
        })}
        barCategoryGap="20%"
        barGap={6}
      >
        {/* Y-axis = activity names */}
        <YAxis type="category" dataKey="name" width={160} />

        {/* X-axis = numeric values */}
        <XAxis type="number" />

        {/* Tooltip */}
        <Tooltip
          formatter={(value, name) => [value, name]}
        />

        {/* Bars: stacked so green progress is on top */}
        <Bar dataKey="planned" fill="#8884d8" name="Planned" stackId="a" />
        <Bar dataKey="progress" fill="#82ca9d" name="Progress" stackId="a" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</Card>


        

        {/* Activities Per Project */}
        <Card style={{ marginTop: 40 }}>
          <CardContent>
            <Typography variant="h6">
              Activities Planned Per Project
            </Typography>

            {activitiesPerProject.map((p) => (
              <div
                key={p.project_id}
                style={{
                  border: "1px solid #ddd",
                  padding: 10,
                  borderRadius: 10,
                  marginBottom: 20,
                  background: darkMode ? "#1e1e1e" : "#fafafa",
                }}
              >
                <Typography variant="h6" style={{ marginBottom: 10 }}>
                  {p.project_name}
                </Typography>

                {p.activities.length === 0 ? (
                  <Typography>No activities planned yet.</Typography>
                ) : (
                  <ul>
                    {p.activities.map((a) => (
                      <li
                        key={a.activity_id}
                        style={{
                          marginBottom: 6,
                          color: getProgressColor(a.progress),
                          fontWeight: "bold",
                        }}
                      >
                        <strong>{a.activity_name}</strong>{" "}
                        — {a.start_date || "-"} → {a.end_date || "-"} ({a.progress}%)
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ThemeProvider>
  );
}
