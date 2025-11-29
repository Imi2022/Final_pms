import React, { useContext, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import Projects from "./Projects";

function CompletedProjects() {
  const { projects = [], activities = [], tasks = [] } = useContext(DataContext);

  const filtered = useMemo(() => {
    return projects
      .map((p) => {
        const projectActivities = activities.filter(
          (a) => Number(a.project_id) === Number(p.project_id)
        );

        const projectTasks = tasks.filter(
          (t) => Number(t.project_id) === Number(p.project_id)
        );

        const completedWeight =
          projectActivities
            .filter((a) => (a.status || "").toLowerCase() === "completed")
            .reduce((sum, a) => sum + (Number(a.weight) || 1), 0) +
          projectTasks
            .filter((t) => (t.status || "").toLowerCase() === "completed")
            .reduce((sum, t) => sum + (Number(t.weight) || 1), 0);

        const completion_percent = Math.min(completedWeight, 100);

        const status =
          completion_percent >= 100
            ? "completed"
            : completion_percent > 0
            ? "in-progress"
            : "pending";

        return { ...p, status, completion_percent };
      })
      .filter((p) => p.status === "completed");
  }, [projects, activities, tasks]);

  return (
    <Projects
      overrideList={filtered}
      title="Completed Projects"
      simpleCompleted={true}   // ← ADD THIS
    />
  );
}

export default CompletedProjects;
