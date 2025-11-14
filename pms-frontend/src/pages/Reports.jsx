import React, { useContext, useState, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { ROLES } from "../constants/roles";
import ProtectedRoute from "../components/ProtectedRoute";
import jsPDF from "jspdf";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b"];

const Reports = () => {
    const { projects, tasks, users } = useContext(DataContext);
    const [selectedProject, setSelectedProject] = useState("");
    const [selectedTaskStatus, setSelectedTaskStatus] = useState("");
    const [selectedUser, setSelectedUser] = useState("");

    const filteredTasks = useMemo(
        () =>
            tasks.filter(
                (t) =>
                    (selectedProject === "" || t.project === selectedProject) &&
                    (selectedTaskStatus === "" || t.status === selectedTaskStatus) &&
                    (selectedUser === "" || t.assignedTo === selectedUser)
            ),
        [tasks, selectedProject, selectedTaskStatus, selectedUser]
    );

    const filteredUsers = useMemo(
        () => users.filter((u) => selectedUser === "" || u.name === selectedUser),
        [users, selectedUser]
    );

    const totalProjects = projects.length;
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter((t) => t.status === "Completed").length;
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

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

    const handleDownloadPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Project Management Reports", 20, 20);


        let y = 40;

        doc.setFontSize(14);
        doc.text("Project Summary Report", 20, y);
        y += 10;
        projects
            .filter((p) => selectedProject === "" || p.title === selectedProject)
            .forEach((p, i) => {
                if (y > 280) { doc.addPage(); y = 20; }
                doc.text(`${i + 1}. ${p.title} `, 25, y);
                y += 10;
            });

        if (y > 280) { doc.addPage(); y = 20; }
        doc.text("Task Completion Report", 20, y);
        y += 10;
        filteredTasks.forEach((t, i) => {
            if (y > 280) { doc.addPage(); y = 20; }
            doc.text(
                `${i + 1}. ${t.name} - ${t.status || "Pending"} - Project: ${t.project || "N/A"} - Assigned: ${t.assignedTo || "N/A"} `,
                25,
                y
            );
            y += 10;
        });

        if (y > 280) { doc.addPage(); y = 20; }
        doc.text("User Performance Report", 20, y);
        y += 10;
        filteredUsers.forEach((u, i) => {
            if (y > 280) { doc.addPage(); y = 20; }
            doc.text(`${i + 1}. ${u.name} - Role: ${u.role} `, 25, y);
            y += 10;
        });

        doc.save("Project_Reports.pdf");


    };

    const getStatusBadge = (status) => {
        if (status === "Completed") return "status-badge status-completed";
        if (status === "in-Progress") return "status-badge status-inprogress";
        return "status-badge status-pending";
    };

    const getCompletionColor = (rate) => {
        if (rate >= 75) return "text-green-600";
        if (rate >= 40) return "text-yellow-600";
        return "text-red-600";
    };

    return (<div className="reports-container"> <span style={{ fontWeight: "bold", fontSize: "16px", padding: "0 8px", color: "black" }}>Reports Dashboard</span>


        {/* Summary Cards */}
        <div className="reports-summary-cards">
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
        <div className="reports-filters">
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
            <button onClick={() => { setSelectedProject(""); setSelectedTaskStatus(""); setSelectedUser(""); }}>Reset Filters</button>
        </div>

        {/* Charts */}
        <div className="reports-charts">
            <div className="reports-chart-card">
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

            <div className="reports-chart-card">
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
                <ul>{projects.filter((p) => selectedProject === "" || p.title === selectedProject).map((p) => <li key={p.id}>{p.title}</li>)}</ul>
            </div>

            <div className="reports-list-card">
                <h3>Task Completion Report</h3>
                <ul>
                    {filteredTasks.map((t) => (
                        <li key={t.id}>
                            {t.name} - <span className={getStatusBadge(t.status)}>{t.status || "Pending"}</span> - Project: {t.project || "N/A"} - Assigned: {t.assignedTo || "N/A"}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="reports-list-card">
                <h3>User Performance Report</h3>
                <ul>{filteredUsers.map((u) => <li key={u.id}>{u.name} - Role: {u.role}</li>)}</ul>
            </div>
        </div>

        <button className="reports-download-btn" onClick={handleDownloadPDF}>
            ⬇️ Download PDF Report
        </button>
    </div>

    );
};

export default function ReportsProtected() {
    return (
        <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}> <Reports /> </ProtectedRoute>
    );
}
