import React, { useState, useEffect } from "react";
import { getProjects, getProjectActivities, addPayment } from "../../api/financeApi";

const AddPaymentForm = ({ onPaymentAdded }) => {
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [form, setForm] = useState({
    project_id: "",
    activity_id: "",
    type: "initial",
    amount: "",
    paid_date: "",
    status: "Pending"
  });

  // Fetch projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await getProjects();
        setProjects(res.data.map(p => ({ id: p.project_id, title: p.title })));
      } catch (err) {
        console.error("Failed to fetch projects:", err);
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchProjects();
  }, []);

  // Handle project selection
  const handleProjectChange = async (e) => {
    const projectId = e.target.value;
    setForm({ ...form, project_id: projectId, activity_id: "" });
    setActivities([]);

    if (!projectId) return;

    setLoadingActivities(true);

    try {
      const res = await getProjectActivities(Number(projectId));

      // FIXED → Correct mapping for backend response
      setActivities(res.data.map(a => ({
        id: a.id,
        name: a.name
      })));

    } catch (err) {
      console.error("Failed to fetch activities:", err);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const type = form.type?.trim();
    const amount = form.amount;

    if (!form.project_id) return alert("Please select a project.");
    if (!type) return alert("Please select the payment type.");
    if (!amount) return alert("Please enter the payment amount.");
    if (!form.status) return alert("Please select the payment status.");

    const data = {
      project_id: Number(form.project_id),
      activity_id: form.activity_id ? Number(form.activity_id) : null,
      type: type,
      amount: Number(amount),
      paid_date: form.paid_date || new Date().toISOString().split("T")[0],
      status: form.status
    };

    try {
      const res = await addPayment(data);
      onPaymentAdded(res.data);

      // reset form
      setForm({
        project_id: "",
        activity_id: "",
        type: "initial",
        amount: "",
        paid_date: "",
        status: "Pending"
      });
      setActivities([]);

    } catch (err) {
      if (err.response) {
        console.error("Server response:", err.response.data);
        alert(`Failed to add payment: ${err.response.data.message || "Check console"}`);
      } else {
        console.error("Request error:", err);
        alert("Failed to add payment. Check console.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "30px" }}>
      <h3>Add Payment</h3>

      <div>
        <label>Project (required):</label>
        {loadingProjects ? (
          <p>Loading projects...</p>
        ) : (
          <select value={form.project_id} onChange={handleProjectChange} required>
            <option value="">Select Project</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label>Activity (optional):</label>
        {loadingActivities ? (
          <p>Loading activities...</p>
        ) : (
          <select
            value={form.activity_id}
            onChange={e => setForm({ ...form, activity_id: e.target.value || "" })}
          >
            <option value="">Select Activity</option>
            {activities.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label>Type (required):</label>
        <select
          value={form.type}
          onChange={e => setForm({ ...form, type: e.target.value })}
          required
        >
          <option value="initial">Initial</option>
          <option value="milestone">Milestone</option>
          <option value="final">Final</option>
        </select>
      </div>

      <div>
        <label>Amount (required):</label>
        <input
          type="number"
          value={form.amount}
          onChange={e => setForm({ ...form, amount: e.target.value })}
          required
          min="0"
          step="0.01"
        />
      </div>

      <div>
        <label>Paid Date (optional):</label>
        <input
          type="date"
          value={form.paid_date}
          onChange={e => setForm({ ...form, paid_date: e.target.value })}
        />
      </div>

      <div>
        <label>Status (required):</label>
        <select
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
          required
        >
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
        </select>
      </div>

      <button type="submit">Add Payment</button>
    </form>
  );
};

export default AddPaymentForm;
