import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const ExpenseChart = ({ expenses }) => {
  const categories = [...new Set(expenses.map(e => e.category || "Misc"))];
  const dataValues = categories.map(cat => 
    expenses.filter(e => (e.category || "Misc") === cat).reduce((acc, e) => acc + Number(e.amount), 0)
  );

  const data = {
    labels: categories,
    datasets: [{
      data: dataValues,
      backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"]
    }]
  };

  return (
    <div style={{ width: "400px" }}>
      <h3>Expenses by Category</h3>
      <Doughnut data={data} />
    </div>
  );
};

export default ExpenseChart;
