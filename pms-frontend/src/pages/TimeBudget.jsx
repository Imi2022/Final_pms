import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TimeBudget() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    project_id: "",
    planned_hours: "",
    planned_budget: "",
  });

  useEffect(() => {
    fetch("/api/time_budget")
      .then((res) => res.json())
      .then((data) => setRecords(data))
      .catch((err) => console.error("Failed to load time_budget:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const res = await fetch("/api/time_budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      const newRow = await res.json();
      setRecords([...records, newRow]);
      setForm({ project_id: "", planned_hours: "", planned_budget: "" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card className="p-5">
        <h2 className="text-xl font-bold mb-4">Add Time & Budget Plan</h2>

        <div className="grid grid-cols-3 gap-4">
          <Input
            name="project_id"
            placeholder="Project ID"
            value={form.project_id}
            onChange={handleChange}
          />
          <Input
            name="planned_hours"
            placeholder="Planned Hours"
            value={form.planned_hours}
            onChange={handleChange}
          />
          <Input
            name="planned_budget"
            placeholder="Planned Budget"
            value={form.planned_budget}
            onChange={handleChange}
          />
        </div>

        <Button className="mt-4" onClick={handleSubmit}>
          Save
        </Button>
      </Card>

      <Card>
        <CardContent>
          <h2 className="text-xl font-bold mb-4">Existing Plans</h2>

          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="p-2">Project ID</th>
                <th className="p-2">Planned Hours</th>
                <th className="p-2">Planned Budget</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr className="border-b" key={r.id}>
                  <td className="p-2">{r.project_id}</td>
                  <td className="p-2">{r.planned_hours}</td>
                  <td className="p-2">${r.planned_budget}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
