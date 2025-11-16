import React from "react";
import Slider from "react-slick";
import "../styles/ProgressCarousel.css"; // Make sure your CSS matches this new structure

export const ProgressCarousel = ({ title, projects, darkMode }) => {
  const slidesToShow = Math.min(projects.length, 1);

  const settings = {
    dots: true,
    infinite: projects.length > slidesToShow,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    arrows: true,
    autoplay: projects.length > slidesToShow,
    autoplaySpeed: 3000,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 1 } },
      { breakpoint: 768, settings: { slidesToShow: 1 } },
    ],
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 70) return "#4caf50";
    if (percentage >= 40) return "#ff9800";
    return "#f44336";
  };

  const bgColor = darkMode ? "#1e1e1e" : "#fff";
  const textColor = darkMode ? "#fff" : "#000";
  const borderColor = darkMode ? "#333" : "#ddd";

  return (
    <div className="progress-carousel-container" style={{ color: textColor }}>
      <h3 className="carousel-title">{title}</h3>
      <Slider {...settings}>
        {projects.map((project) => {
          const percentage = project.completion_percent ?? 0;
          const barColor = getProgressColor(percentage);

          return (
            <div key={project.id} className="progress-card-wrapper flex-slide">
              <div
                className="project-slide flex-row"
                style={{
                  backgroundColor: bgColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: "8px",
                  padding: "20px",
                }}
              >
                {/* Left: Project Info */}
                <div className="project-card" style={{ color: textColor, flex: 1 }}>
                  <h4>{project.project_name}</h4>
                  <div className="progress-bar-container" style={{ margin: "10px 0", height: "10px", backgroundColor: "#ddd", borderRadius: "5px" }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: barColor,
                        height: "100%",
                        borderRadius: "5px",
                      }}
                    ></div>
                  </div>
                  <p>{percentage}% Completed</p>
                </div>

                {/* Right: Tasks List */}
                <div className="project-tasks scrollable-tasks" style={{ color: textColor, flex: 1, marginLeft: "20px", maxHeight: "200px", overflowY: "auto" }}>
                  <h5>Tasks</h5>
                  {project.tasks?.map((task) => {
                    const taskPercent = Math.round((task.completedSubtasks / task.totalSubtasks) * 100);
                    const taskBarColor = taskPercent >= 70 ? "#4caf50" : taskPercent >= 40 ? "#ff9800" : "#f44336";

                    return (
                      <div key={task.id} className="task-item" style={{ marginBottom: "10px" }}>
                        <span className="task-name">{task.name}</span>
                        <div className="task-progress-bar-container" style={{ backgroundColor: "#ddd", height: "8px", borderRadius: "4px", margin: "5px 0" }}>
                          <div
                            className="task-progress-bar-fill"
                            style={{ width: `${taskPercent}%`, backgroundColor: taskBarColor, height: "100%", borderRadius: "4px" }}
                          ></div>
                        </div>
                        <span className="task-percent">{taskPercent}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </Slider>
    </div>
  );
};
