import React, { useContext, useState, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { ROLES } from "../constants/roles";
import ProtectedRoute from "../components/ProtectedRoute";
import jsPDF from "jspdf";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"]; // Added red for overdue

const Reports = () => {
  const { projects, tasks, users } = useContext(DataContext);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedTaskStatus, setSelectedTaskStatus] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [activeTab, setActiveTab] = useState("daily");

  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  // ---------------- Date Filtering ----------------
  const filterByDate = (task) => {
    if (!task.startDate) return true;
    const taskDate = new Date(task.startDate);
    const today = new Date();

    if (customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      return taskDate >= start && taskDate <= end;
    }

    if (activeTab === "daily") {
      return (
        taskDate.getFullYear() === today.getFullYear() &&
        taskDate.getMonth() === today.getMonth() &&
        taskDate.getDate() === today.getDate()
      );
    } else if (activeTab === "weekly") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return taskDate >= weekStart && taskDate <= weekEnd;
    } else if (activeTab === "monthly") {
      return taskDate.getFullYear() === today.getFullYear() && taskDate.getMonth() === today.getMonth();
    }
    return true;
  };

  // ---------------- Filtered Data ----------------
  const filteredTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (selectedProject === "" || t.project === selectedProject) &&
          (selectedTaskStatus === "" || t.status === selectedTaskStatus) &&
          (selectedUser === "" || t.assignedTo === selectedUser) &&
          filterByDate(t)
      ),
    [tasks, selectedProject, selectedTaskStatus, selectedUser, activeTab, customStartDate, customEndDate]
  );

  const filteredUsers = useMemo(
    () => users.filter((u) => selectedUser === "" || u.name === selectedUser),
    [users, selectedUser]
  );

  // ---------------- Summary Metrics ----------------
  const totalProjects = projects.length;
  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t) => t.status === "Completed").length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // ---------------- Chart Data ----------------
  const chartData = [
    { name: "Completed", value: completedTasks },
    { name: "Pending", value: totalTasks - completedTasks },
  ];

  const userTaskData = users.map((u) => {
    const userTasks = filteredTasks.filter((t) => t.assignedTo === u.name);
    const completed = userTasks.filter((t) => t.status === "Completed").length;
    const pending = userTasks.filter((t) => t.status !== "Completed").length;
    return { name: u.name, Completed: completed, Pending: pending };
  });

  // ---------------- Helpers ----------------
  const getStatusBadge = (task) => {
    const today = new Date();
    const endDate = task.endDate ? new Date(task.endDate) : null;
    if (task.status === "Completed") return "status-badge status-completed";
    if (endDate && task.status !== "Completed" && endDate < today) return "status-badge status-overdue"; // red for overdue
    if (task.status === "in-Progress") return "status-badge status-inprogress";
    return "status-badge status-pending";
  };

  const getCompletionColor = (rate) => {
    if (rate >= 75) return "text-green-600";
    if (rate >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  // ---------------- PDF Export ----------------
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const periodText =
      customStartDate && customEndDate
        ? `${customStartDate} to ${customEndDate}`
        : activeTab.toUpperCase();
    doc.setFontSize(16);
    doc.text(`Project Management Reports - ${periodText}`, 20, 20);

    let y = 40;
    const writeSection = (title, items) => {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.text(title, 20, y);
      y += 10;
      items.forEach((item, i) => {
        if (y > 280) { doc.addPage(); y = 20; }
        doc.setFontSize(12);
        doc.text(`${i + 1}. ${item}`, 25, y);
        y += 10;
      });
      y += 10;
    };

    writeSection(
      "Project Summary Report",
      projects.filter((p) => selectedProject === "" || p.title === selectedProject).map((p) => p.title)
    );

    writeSection(
      "Task Completion Report",
      filteredTasks.map((t) => `${t.name} - ${t.status || "Pending"} - Project: ${t.project || "N/A"} - Assigned: ${t.assignedTo || "N/A"}`)
    );

    writeSection(
      "User Performance Report",
      filteredUsers.map((u) => `${u.name} - Role: ${u.role}`)
    );

    doc.save(`Project_Reports_${periodText}.pdf`);
  };

  // ---------------- JSX ----------------
  return (
    <div className="reports-container">
      <h2 style={{ fontWeight: "bold", fontSize: "18px", marginBottom: "16px" }}>Reports Dashboard</h2>

      {/* Tabs */}
      <div style={{ marginBottom: "20px" }}>
        {["daily", "weekly", "monthly"].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setCustomStartDate("");
              setCustomEndDate("");
            }}
            style={{
              padding: "6px 12px",
              marginRight: "8px",
              background: activeTab === tab ? "#4F46E5" : "#E5E7EB",
              color: activeTab === tab ? "#fff" : "#111827",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Custom Date Range */}
      <div style={{ marginBottom: "20px", display: "flex", gap: "10px", alignItems: "center" }}>
        <label>From: <input type="date" value={customStartDate} onChange={(e) => setCustomStartDate(e.target.value)} /></label>
        <label>To: <input type="date" value={customEndDate} onChange={(e) => setCustomEndDate(e.target.value)} /></label>
        <button onClick={() => setActiveTab("")} style={{ padding: "6px 12px", background: "#4F46E5", color: "#fff", borderRadius: "6px" }}>Apply</button>
        <button onClick={() => { setCustomStartDate(""); setCustomEndDate(""); setActiveTab("daily"); }} style={{ padding: "6px 12px", borderRadius: "6px" }}>Reset</button>
      </div>

      {/* Summary Cards */}
      <div className="reports-summary-cards" style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
        <div className="reports-summary-card">
          <h3>Total Projects</h3>
          <p className="text-blue-600">{totalProjects}</p>
        </div>
        <div className="reports-summary-card">
          <h3>Total Tasks</h3>
          <p className="text-blue-600">{totalTasks}</p>
        </div>
        <div className="reports-summary-card">
          <h3>Completed Tasks</h3>
          <p className="text-green-600">{completedTasks}</p>
        </div>
        <div className="reports-summary-card">
          <h3>Completion Rate</h3>
          <p className={getCompletionColor(completionRate)}>{completionRate}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="reports-filters" style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
          <option value="">All Projects</option>
          {projects.map((p) => (<option key={p.id} value={p.title}>{p.title}</option>))}
        </select>

        <select value={selectedTaskStatus} onChange={(e) => setSelectedTaskStatus(e.target.value)}>
          <option value="">All Task Status</option>
          <option value="Pending">Pending</option>
          <option value="in-Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
          <option value="">All Users</option>
          {users.map((u) => (<option key={u.id} value={u.name}>{u.name}</option>))}
        </select>

        <button onClick={() => { setSelectedProject(""); setSelectedTaskStatus(""); setSelectedUser(""); }}>
          Reset Filters
        </button>
      </div>

      {/* Charts */}
      <div className="reports-charts" style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div className="reports-chart-card" style={{ flex: 1 }}>
          <h3>Task Completion Overview</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={chartData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="reports-chart-card" style={{ flex: 1 }}>
          <h3>User Task Overview</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={userTaskData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Completed" fill="#22c55e" />
              <Bar dataKey="Pending" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Reports Lists */}
      <div className="space-y-4">
        <div className="reports-list-card">
          <h3>Project Summary Report</h3>
          <ul>
            {projects.filter((p) => selectedProject === "" || p.title === selectedProject)
              .map((p) => <li key={p.id}>{p.title}</li>)}
          </ul>
        </div>

        <div className="reports-list-card">
          <h3>Task Completion Report</h3>
          <ul>
            {filteredTasks.map((t) => (
              <li key={t.id} style={{ color: getStatusBadge(t) === "status-badge status-overdue" ? "#ef4444" : "#111827" }}>
                {t.name} - <span className={getStatusBadge(t)}>{t.status || "Pending"}</span> - Project: {t.project || "N/A"} - Assigned: {t.assignedTo || "N/A"} - End: {t.endDate || "N/A"}
              </li>
            ))}
          </ul>
        </div>

        <div className="reports-list-card">
          <h3>User Performance Report</h3>
          <ul>{filteredUsers.map((u) => <li key={u.id}>{u.name} - Role: {u.role}</li>)}</ul>
        </div>
      </div>

      <button
        className="reports-download-btn"
        onClick={handleDownloadPDF}
        style={{ marginTop: "20px", padding: "10px 16px", background: "#4F46E5", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
      >
        ⬇️ Download PDF Report
      </button>
    </div>
  );
};

export default function ReportsProtected() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
      <Reports />
    </ProtectedRoute>
  );
}
