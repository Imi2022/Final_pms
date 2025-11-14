import React from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const ChartComponent = ({ data }) => {
    const COLORS = ["#3b82f6", "#22c55e"];

    return (
        <div className="flex justify-center items-center">
            <PieChart width={300} height={250}>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </div>
    );
};

export default ChartComponent;
