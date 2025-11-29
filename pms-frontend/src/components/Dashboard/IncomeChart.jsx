import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const IncomeChart = ({ payments }) => {
  const initial = payments.filter(p => p.type === "initial")
    .reduce((acc, p) => acc + Number(p.amount), 0);
  const milestone = payments.filter(p => p.type === "milestone")
    .reduce((acc, p) => acc + Number(p.amount), 0);
  const finalPayment = payments.filter(p => p.type === "final")
    .reduce((acc, p) => acc + Number(p.amount), 0);

  const data = {
    labels: ["Initial", "Milestone", "Final"],
    datasets: [{
      data: [initial, milestone, finalPayment],
      backgroundColor: ["#36A2EB", "#FFCE56", "#FF6384"]
    }]
  };

  return (
    <div style={{ width: "400px" }}>
      <h3>Income Breakdown</h3>
      <Pie data={data} />
    </div>
  );
};

export default IncomeChart;
