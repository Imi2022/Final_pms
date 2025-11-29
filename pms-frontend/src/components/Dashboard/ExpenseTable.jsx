import React, { useState } from "react";
import { updateExpense, deleteExpense } from "../../api/financeApi";

const ExpenseTable = ({ expenses, onRefresh }) => {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ category: "", amount: "", expense_date: "", notes: "" });

  const handleEdit = (expense) => {
    setEditingId(expense.id);
    setEditForm({
      category: expense.category,
      amount: expense.amount,
      expense_date: expense.expense_date || "",
      notes: expense.notes || ""
    });
  };

  const handleSave = async (id) => {
    try {
      await updateExpense(id, editForm);
      setEditingId(null);
      onRefresh();
    } catch (err) {
      console.error("Error updating expense:", err);
      alert("Failed to update expense");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await deleteExpense(id);
      onRefresh();
    } catch (err) {
      console.error("Error deleting expense:", err);
      alert("Failed to delete expense");
    }
  };

  return (
    <div style={{ marginTop: "40px" }}>
      <h3>Expenses</h3>
      <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Project</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map(e => (
            <tr key={e.id}>
              <td>{e.project_title}</td>
              <td>{editingId === e.id ? <input value={editForm.category} onChange={ev => setEditForm({ ...editForm, category: ev.target.value })} /> : e.category}</td>
              <td>{editingId === e.id ? <input type="number" value={editForm.amount} onChange={ev => setEditForm({ ...editForm, amount: ev.target.value })} /> : e.amount}</td>
              <td>{editingId === e.id ? <input type="date" value={editForm.expense_date || ""} onChange={ev => setEditForm({ ...editForm, expense_date: ev.target.value })} /> : e.expense_date || "-"}</td>
              <td>{editingId === e.id ? <input value={editForm.notes} onChange={ev => setEditForm({ ...editForm, notes: ev.target.value })} /> : e.notes || "-"}</td>
              <td>
                {editingId === e.id ? (
                  <>
                    <button onClick={() => handleSave(e.id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleEdit(e)}>Edit</button>
                    <button onClick={() => handleDelete(e.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenseTable;
