import React from "react";

const SummaryWidgets = ({ payments, expenses }) => {
  const totalIncome = payments
    .filter(p => p.status === "Paid")
    .reduce((acc, cur) => acc + Number(cur.amount), 0);

  const totalExpenses = expenses.reduce((acc, cur) => acc + Number(cur.amount), 0);
  const profitLoss = totalIncome - totalExpenses;

  const outstandingInvoices = payments
    .filter(p => p.status === "Pending")
    .reduce((acc, cur) => acc + Number(cur.amount), 0);

  return (
    <div style={{ display: "flex", gap: "20px" }}>
      <div>Total Income: ${totalIncome.toLocaleString()}</div>
      <div>Total Expenses: ${totalExpenses.toLocaleString()}</div>
      <div>Profit / Loss: ${profitLoss.toLocaleString()}</div>
      <div>Outstanding Invoices: ${outstandingInvoices.toLocaleString()}</div>
    </div>
  );
};

export default SummaryWidgets;
