import React, { useState, useEffect } from "react";
import { getProjects, getProjectActivities, addExpense } from "../../api/financeApi";

const AddExpenseForm = ({ onExpenseAdded }) => {
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [form, setForm] = useState({
    project_id: "",
    activity_id: "",
    description: "",
    amount: "",
    expense_date: "",
    status: "Pending"
  });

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

  const handleProjectChange = async (e) => {
    const projectId = e.target.value;

    setForm({ ...form, project_id: projectId, activity_id: "" });
    setActivities([]);

    if (!projectId) return;

    setLoadingActivities(true);
    try {
      const res = await getProjectActivities(Number(projectId));
      setActivities(res.data.map(a => ({ id: a.activity_id, name: a.activity_name })));
    } catch (err) {
      console.error("Failed to fetch activities:", err);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.project_id) return alert("Please select a project.");
    if (!form.description) return alert("Enter description.");
    if (!form.amount) return alert("Enter amount.");

    const data = {
      project_id: Number(form.project_id),
      activity_id: form.activity_id ? Number(form.activity_id) : null,
      description: form.description,
      amount: Number(form.amount),
      expense_date: form.expense_date || new Date().toISOString().split("T")[0],
      status: form.status
    };

    try {
      await addExpense(data);

      // refresh dashboard
      onExpenseAdded();

      // reset form
      setForm({
        project_id: "",
        activity_id: "",
        description: "",
        amount: "",
        expense_date: "",
        status: "Pending"
      });
      setActivities([]);

    } catch (err) {
      console.error("Failed to add expense:", err);
      alert("Failed to add expense.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
      <h3>Add Expense</h3>

      <div>
        <label>Project:</label>
        {loadingProjects ? (
          <p>Loading...</p>
        ) : (
          <select value={form.project_id} onChange={handleProjectChange}>
            <option value="">Select Project</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label>Activity:</label>
        {loadingActivities ? (
          <p>Loading...</p>
        ) : (
          <select
            value={form.activity_id}
            onChange={e => setForm({ ...form, activity_id: e.target.value })}
          >
            <option value="">Select Activity</option>
            {activities.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label>Description:</label>
        <input
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          required
        />
      </div>

      <div>
        <label>Amount:</label>
        <input
          type="number"
          value={form.amount}
          onChange={e => setForm({ ...form, amount: e.target.value })}
          required
        />
      </div>

      <div>
        <label>Expense Date:</label>
        <input
          type="date"
          value={form.expense_date}
          onChange={e => setForm({ ...form, expense_date: e.target.value })}
        />
      </div>

      <div>
        <label>Status:</label>
        <select
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
        >
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
        </select>
      </div>

      <button type="submit">Add Expense</button>
    </form>
  );
};

export default AddExpenseForm;
