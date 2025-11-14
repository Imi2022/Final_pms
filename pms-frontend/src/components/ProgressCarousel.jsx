import React, { useState } from "react";
import Slider from "react-slick";
import "../styles/ProgressCarousel.css";

export const ProgressCarousel = ({ title, items }) => {
  const slidesToShow = Math.min(items.length, 1); // show 1 project at a time

  const settings = {
    dots: true,
    infinite: items.length > slidesToShow,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    arrows: true,
    autoplay: items.length > slidesToShow,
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

  return (
    <div className="progress-carousel-container">
      <h3 className="carousel-title">{title}</h3>
      <Slider {...settings}>
        {items.map((item) => {
          const total = item.done + item.notDone;
          const percentage = total === 0 ? 0 : Math.round((item.done / total) * 100);
          const barColor = getProgressColor(percentage);

          return (
            <div key={item.id} className="progress-card-wrapper flex-slide">
              {/* Flex container: Left = Project Card, Right = Tasks List */}
              <div className="project-slide flex-row">
                
                {/* Left: Project Card */}
                <div className="project-card">
                  <h4>{item.name}</h4>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${percentage}%`, backgroundColor: barColor }}
                    ></div>
                  </div>
                  <p>{percentage}% Completed</p>
                </div>

                {/* Right: Tasks List */}
                <div className="project-tasks scrollable-tasks">
                  <h5>Tasks</h5>
                  {item.tasks.map((task) => {
                    const taskPercent = Math.round(
                      (task.completedSubtasks / task.totalSubtasks) * 100
                    );

                    let taskBarColor = "#f44336";
                    if (taskPercent >= 70) taskBarColor = "#4caf50";
                    else if (taskPercent >= 40) taskBarColor = "#ff9800";

                    return (
                      <div key={task.id} className="task-item">
                        <span className="task-name">{task.name}</span>
                        <div className="task-progress-bar-container">
                          <div
                            className="task-progress-bar-fill"
                            style={{ width: `${taskPercent}%`, backgroundColor: taskBarColor }}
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
