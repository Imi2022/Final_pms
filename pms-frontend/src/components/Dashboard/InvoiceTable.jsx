import React, { useState } from "react";
import { updatePayment, deletePayment } from "../../api/financeApi";

const InvoiceTable = ({ payments, onRefresh }) => {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ status: "", paid_date: "" });

  const handleEdit = (payment) => {
    setEditingId(payment.id);
    setEditForm({ status: payment.status, paid_date: payment.paid_date || "" });
  };

  const handleSave = async (id) => {
    try {
      await updatePayment(id, editForm);
      setEditingId(null);
      onRefresh();
    } catch (err) {
      console.error("Error updating payment:", err);
      alert("Failed to update payment");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) return;
    try {
      await deletePayment(id);
      onRefresh();
    } catch (err) {
      console.error("Error deleting payment:", err);
      alert("Failed to delete payment");
    }
  };

  return (
    <div style={{ marginTop: "40px" }}>
      <h3>Invoices</h3>
      <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Project</th>
            <th>Activity</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Paid Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id}>
              <td>{p.project_title}</td>
              <td>{p.activity_name || "-"}</td>
              <td>{p.type}</td>
              <td>${Number(p.amount).toLocaleString()}</td>
              <td>
                {editingId === p.id ? (
                  <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                ) : p.status}
              </td>
              <td>
                {editingId === p.id ? (
                  <input type="date" value={editForm.paid_date || ""} onChange={e => setEditForm({ ...editForm, paid_date: e.target.value })} />
                ) : p.paid_date || "-"}
              </td>
              <td>
                {editingId === p.id ? (
                  <>
                    <button onClick={() => handleSave(p.id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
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

export default InvoiceTable;
