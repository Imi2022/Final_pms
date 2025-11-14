import React, { useContext, useEffect, useState } from "react";
import { DataContext } from "../context/DataContext";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Slider from "react-slick";
import "../styles/Dashboard.css";
import "../styles/ProgressCarousel.css";

function Dashboard() {
  const { users, projects, tasks } = useContext(DataContext);

  const [counts, setCounts] = useState({ users: 0, projects: 0, tasks: 0 });
  const [taskStatusData, setTaskStatusData] = useState([]);

  useEffect(() => {
    setCounts({
      users: users.length,
      projects: projects.length,
      tasks: tasks.length,
    });

    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status !== "completed").length;

    setTaskStatusData([
      { name: "Completed", value: completed },
      { name: "Pending", value: pending },
    ]);
  }, [users, projects, tasks]);

  const COLORS = ["#00c49f", "#ff8042"];

  // Prepare project progress for carousel
  const projectProgress = projects.map((p) => {
    const totalTasks = tasks.filter((t) => t.projectId === p.project_id).length;
    const completedTasks = tasks.filter(
      (t) => t.projectId === p.project_id && t.status === "completed"
    ).length;
    const percentDone = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      id: p.project_id,
      name: p.title,
      percentDone,
    };
  });

  const carouselSettings = {
    dots: true,
    infinite: projectProgress.length > 1,
    speed: 500,
    slidesToShow: 1, // one project per slide
    slidesToScroll: 1,
    arrows: true,
  };

  return (
    <div
      className="dashboard-layout"
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "#f9f9f9",
        padding: 10,
      }}
    >
      {/* Sticky Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          backgroundColor: "#f9f9f9",
          padding: "20px",
          borderBottom: "1px solid #ddd",
        }}
      >
        <h2 style={{ margin: 0 }}>Dashboard Overview</h2>
      </div>

      {/* Scrollable Content */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
        }}
      >
        {/* Summary Cards + Carousel */}
        <div
          style={{
            display: "flex",
            gap: "20px",
            marginBottom: "20px",
            alignItems: "flex-start",
            flexWrap: "wrap",
          }}
        >
          {/* Summary Cards */}
          <div
            style={{
              display: "flex",
              gap: "20px",
              flexWrap: "wrap",
              flex: "1",
            }}
          >
            {[
              { label: "Total Projects", value: counts.projects },
              { label: "Total Tasks", value: counts.tasks },
              { label: "Total Users", value: counts.users },
            ].map((item, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  flex: "0 0 150px",
                  padding: "20px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  backgroundColor: "#fff",
                  textAlign: "center",
                }}
              >
                <h3>{item.label}</h3>
                <p style={{ fontSize: "1.5rem", margin: 0 }}>{item.value}</p>
              </div>
            ))}
          </div>

          {/* Progress Carousel: one project per slide */}
          <div
            className="card"
            style={{
              flex: "2",
              minWidth: "300px",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              backgroundColor: "#fff",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <h3 style={{ marginBottom: "15px" }}>Project Progress</h3>
            <Slider {...carouselSettings}>
              {projectProgress.map((proj) => (
                <div
                  key={proj.id}
                  className="carousel-card"
                  style={{
                    minHeight: "150px",
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#f5f5f5",
                    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <h4
                    style={{
                      marginBottom: "15px",
                      textAlign: "center",
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                    }}
                  >
                    {proj.name}
                  </h4>
                  <div
                    style={{
                      width: "80%",
                      height: "20px",
                      borderRadius: "10px",
                      background: "#ddd",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${proj.percentDone}%`,
                        height: "100%",
                        background: "#00c49f",
                        transition: "width 0.5s",
                      }}
                    />
                  </div>
                  <p style={{ marginTop: "10px" }}>{proj.percentDone}% done</p>
                </div>
              ))}
            </Slider>
          </div>
        </div>

        {/* Charts Section */}
        <div
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            marginTop: "20px",
          }}
        >
          {/* Current Stats Bar Chart */}
          <div
            className="chart-card"
            style={{
              flex: "1 1 300px",
              minWidth: "280px",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              backgroundColor: "#fff",
            }}
          >
            <h4>Current Stats</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  {
                    name: "Current",
                    Projects: counts.projects,
                    Tasks: counts.tasks,
                    Users: counts.users,
                  },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Projects" fill="#007bff" />
                <Bar dataKey="Tasks" fill="#00c49f" />
                <Bar dataKey="Users" fill="#ff7300" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Task Status Pie Chart */}
          <div
            className="chart-card"
            style={{
              flex: "1 1 300px",
              minWidth: "280px",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              backgroundColor: "#fff",
            }}
          >
            <h4>Task Status</h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
