import React, { useContext, useState } from "react";
import { DataContext } from "../context/DataContext";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FaProjectDiagram, FaTasks, FaClipboardList, FaUsers } from "react-icons/fa"; 

import {
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Switch,
  FormControlLabel,
} from "@mui/material";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { projects, activities, users } = useContext(DataContext);
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => setDarkMode(!darkMode);

  // ===============================
  // Helper: Calculate project completion based on weighted activities
  // ===============================
  const calculateProjectCompletion = (projectId) => {
    const projectActivities = activities.filter((a) => a.project_id === projectId);
    if (!projectActivities.length) return 0;

    let totalWeight = 0;
    projectActivities.forEach((a) => {
      const weight = a.weight ?? 0;
      const completedPercent = a.status.toLowerCase() === "completed" ? weight : 0;
      totalWeight += completedPercent;
    });

    return Math.min(totalWeight, 100); // Cap at 100%
  };

  // ===============================
  // Counts for summary cards
  // ===============================
  const counts = {
    projects: projects.length,
    tasks: activities.length,
    users: users?.length || 0,
  };

  // ===============================
  // Prepare chart data with calculated progress
  // ===============================
  const chartData = projects.map((p) => {
    const completion = calculateProjectCompletion(p.project_id);
    return {
      name: p.title,
      progress: completion,
      status: completion === 100 ? "completed" : "in-progress",
    };
  });

  const getProgressColor = (value, status) => {
    if (status.toLowerCase() === "completed") return "#10B981"; // Green
    if (status.toLowerCase() === "in-progress") return "#2563EB"; // Blue
    if (status.toLowerCase() === "delayed") return "#f44336"; // Red
    return "#9CA3AF"; // Gray
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "#4caf50";
      case "in progress":
        return "#ff9800";
      case "delayed":
        return "#f44336";
      default:
        return darkMode ? "#fff" : "#000";
    }
  };

  return (
    <div
      style={{
        padding: "10px",
        maxWidth: "1600px",
        margin: "0 auto",
        background: darkMode ? "#121212" : "#f5f5f5",
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Dark Mode Toggle */}
      <FormControlLabel
        control={<Switch checked={darkMode} onChange={toggleTheme} />}
        label="Dark Mode"
        style={{ marginBottom: "20px" }}
      />

 {/* Project Dashboard on the right */}
      <Typography
        variant="h5"
        color={darkMode ? "#fff" : "#000"}
        textAlign="center"
      >
        Projects 
      </Typography>

      {/* Swiper Carousel */}
      <div style={{ overflow: "hidden", borderRadius: "8px", marginBottom: "30px" }}>
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000 }}
          spaceBetween={20}
          slidesPerView={1}
        >
          {chartData.map((project, idx) => (
            <SwiperSlide key={idx}>
              <div
                style={{
                  background: "#1976d2",
                  color: "#fff",
                  padding: "30px 20px",
                  textAlign: "center",
                  borderRadius: "8px",
                }}
              >
                <Typography variant="h5" style={{ fontWeight: 700 }}>
                  {project.name} : {project.progress}%
                </Typography>
                <Typography>Status: {project.status}</Typography>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Summary Cards */}
      <Grid container spacing={2} marginBottom={4}>
  {[
    {
      label: "Total Projects",
      value: counts.projects,
      icon: <FaProjectDiagram size={30} />,
      color: "#2563EB", // Blue
    },
    {
      label: "Total Activities",
      value: activities.length,
      icon: <FaTasks size={30} />,
      color: "#10B981", // Green
    },
    {
      label: "Total Tasks",
      value: counts.tasks,
      icon: <FaClipboardList size={30} />,
      color: "#F59E0B", // Amber
    },
    {
      label: "Total Users",
      value: counts.users,
      icon: <FaUsers size={30} />,
      color: "#EF4444", // Red
    },
  ].map((item, idx) => (
    <Grid item key={idx} xs={12} sm={3}>
      <Card
        style={{
          backgroundColor: darkMode ? "#1e1e1e" : "#fff",
          color: darkMode ? "#fff" : "#000",
          textAlign: "center",
          padding: "10px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
          borderTop: `5px solid ${item.color}`, // colored top border
        }}
      >
        <div style={{ color: item.color }}>{item.icon}</div>
        <Typography variant="h6">{item.label}</Typography>
        <Typography variant="h4">{item.value}</Typography>
      </Card>
    </Grid>
  ))}
</Grid>

      {/* Line Chart */}
      <Card style={{ marginBottom: "30px", backgroundColor: darkMode ? "#1e1e1e" : "#fff" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom color={darkMode ? "#fff" : "#000"}>
            Project Progress Overview
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" stroke={darkMode ? "#fff" : "#000"} />
              <YAxis stroke={darkMode ? "#fff" : "#000"} domain={[0, 100]} />
              <Tooltip
                formatter={(value) => [`${value}%`, "Progress"]}
                contentStyle={{
                  backgroundColor: darkMode ? "#333" : "#fff",
                  color: darkMode ? "#fff" : "#000",
                }}
              />
              <Line
                type="monotone"
                dataKey="progress"
                stroke="#2563EB"
                strokeWidth={3}
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  return (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={6}
                      stroke="#fff"
                      strokeWidth={2}
                      fill={getProgressColor(payload.progress, payload.status)}
                    />
                  );
                }}
                activeDot={(props) => {
                  const { cx, cy, payload } = props;
                  return (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={8}
                      stroke="#fff"
                      strokeWidth={2}
                      fill={getProgressColor(payload.progress, payload.status)}
                    />
                  );
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Activity Table */}
      <Card
        style={{
          backgroundColor: darkMode ? "#1e1e1e" : "#fff",
          minHeight: "200px",
          marginBottom: "20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CardContent style={{ flex: 1 }}>
          <Typography variant="h6" gutterBottom color={darkMode ? "#fff" : "#000"}>
            Activities
          </Typography>
          <div style={{ overflowX: "auto", overflowY: "visible" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>Name</TableCell>
                  <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>Status</TableCell>
                  <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>Start Date</TableCell>
                  <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>End Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {activities.map((activity, idx) => (
                  <TableRow key={idx} style={{ backgroundColor: darkMode ? "#333" : "#fff" }}>
                    <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>
                      {activity.activity_name}
                    </TableCell>
                    <TableCell style={{ color: getStatusColor(activity.status) }}>
                      {activity.status}
                    </TableCell>
                    <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>
                      {activity.start_date}
                    </TableCell>
                    <TableCell style={{ color: darkMode ? "#fff" : "#000" }}>
                      {activity.end_date}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
