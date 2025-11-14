// src/components/ProjectProgressCarousel.jsx
import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const sliderSettings = {
  dots: true,
  infinite: false,
  speed: 500,
  slidesToShow: 1, // show 1 project at a time
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 4000,
};

const ProjectProgressCarousel = ({ projects, tasks }) => {
  return (
    <div style={{ margin: "20px 0" }}>
      <h3>Projects Progress</h3>
      <Slider {...sliderSettings}>
        {projects.map((project) => {
          const doneCount = tasks.filter(
            (t) => t.projectId === project.id && t.status === "completed"
          ).length;
          const notDoneCount = tasks.filter(
            (t) => t.projectId === project.id && t.status !== "completed"
          ).length;
          const total = doneCount + notDoneCount;
          const donePercent = total > 0 ? (doneCount / total) * 100 : 0;
          const notDonePercent = total > 0 ? (notDoneCount / total) * 100 : 0;

          return (
            <div key={project.id} style={{ padding: "10px" }}>
              <div
                style={{
                  padding: "20px",
                  borderRadius: "10px",
                  backgroundColor: "#fff",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                  textAlign: "center",
                }}
              >
                <h4>{project.name}</h4>
                <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                  <div
                    style={{
                      flex: donePercent,
                      backgroundColor: "#00c49f",
                      height: "25px",
                      borderRadius: "5px",
                      color: "#fff",
                      lineHeight: "25px",
                      fontWeight: "bold",
                    }}
                  >
                    {Math.round(donePercent)}% Done
                  </div>
                  <div
                    style={{
                      flex: notDonePercent,
                      backgroundColor: "#ff8042",
                      height: "25px",
                      borderRadius: "5px",
                      color: "#fff",
                      lineHeight: "25px",
                      fontWeight: "bold",
                    }}
                  >
                    {Math.round(notDonePercent)}% Pending
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </Slider>
    </div>
  );
};

export default ProjectProgressCarousel;
