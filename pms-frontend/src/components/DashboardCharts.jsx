import React from "react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

function DashboardCharts({ counts }) {
    // Transform counts into chart-friendly data
    const data = [
        { name: "Current", Projects: counts.projects, Tasks: counts.tasks, Users: counts.users },
    ];

    return (
        <div className="chart-container">
            <h2>Dashboard Overview</h2>

            {/* Line Chart */}
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Projects" stroke="#007bff" strokeWidth={3} />
                    <Line type="monotone" dataKey="Tasks" stroke="#00c49f" strokeWidth={3} />
                    <Line type="monotone" dataKey="Users" stroke="#ff7300" strokeWidth={3} />
                </LineChart>
            </ResponsiveContainer>

            {/* Bar Chart */}
            <h2 style={{ marginTop: "40px" }}>Count Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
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
    );
}

export default DashboardCharts;
