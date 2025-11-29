import React, { useEffect, useState } from "react";
import { getPayments, getExpenses, getProjects } from "../api/financeApi";

// Corrected imports with explicit .jsx extensions
import SummaryWidgets from "../components/Dashboard/SummaryWidgets.jsx";
import IncomeChart from "../components/Dashboard/IncomeChart.jsx";
import ExpenseChart from "../components/Dashboard/ExpenseChart.jsx";
import InvoiceTable from "../components/Dashboard/InvoiceTable.jsx";
import ExpenseTable from "../components/Dashboard/ExpenseTable.jsx";
import AddPaymentForm from "../components/Dashboard/AddPaymentForm.jsx";
import AddExpenseForm from "../components/Dashboard/AddExpenseForm.jsx";

// If using Material-UI button and react-router
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import { FaClipboardList } from "react-icons/fa";

const FinancialDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);

  // Fetch all data
  const refreshData = () => {
    getPayments()
      .then((res) => setPayments(res.data))
      .catch((err) => console.error("Error fetching payments:", err));

    getExpenses()
      .then((res) => setExpenses(res.data))
      .catch((err) => console.error("Error fetching expenses:", err));

    getProjects()
      .then((res) => setProjects(res.data))
      .catch((err) => console.error("Error fetching projects:", err));
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <div style={{ padding: "10px" }}>
      <h3>Finance management</h3>

{/* Return Button */}
<div style={{ display: "flex", justifyContent: "right", padding: "20px 0" }}>
  <Button
    variant="contained"
    color="secondary"
    component={Link}
    to="/dashboard"
    startIcon={<FaClipboardList />}
  >
    Return
  </Button>

      </div>
      {/* Summary Widgets */}
      <SummaryWidgets payments={payments} expenses={expenses} />

      {/* Charts */}
      <div style={{ display: "flex", gap: "40px", marginTop: "30px" }}>
        <IncomeChart payments={payments} />
        <ExpenseChart expenses={expenses} />
      </div>

      {/* Tables */}
      <InvoiceTable payments={payments} onRefresh={refreshData} />
      <ExpenseTable expenses={expenses} onRefresh={refreshData} />

      {/* Add Payment / Expense Forms */}
      <div style={{ display: "flex", gap: "50px", marginTop: "50px" }}>
        <AddPaymentForm onPaymentAdded={refreshData} />
        <AddExpenseForm onExpenseAdded={refreshData} />
      </div>


    </div>
  );
};

export default FinancialDashboard;
