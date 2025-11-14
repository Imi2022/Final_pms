// src/components/DashboardCarousel.jsx
import React from "react";
import Slider from "react-slick";

const DashboardCarousel = () => {
  const settings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 3,     // Show 3 slides at a time
    slidesToScroll: 1,
    autoplay: false,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 2 },
      },
      {
        breakpoint: 600,
        settings: { slidesToShow: 1 },
      },
    ],
  };

  const cards = [
    { title: "Projects", value: 24, color: "#4caf50" },
    { title: "Tasks", value: 56, color: "#2196f3" },
    { title: "Users", value: 12, color: "#ff9800" },
    { title: "Reports", value: 8, color: "#f44336" },
    { title: "Documents", value: 34, color: "#9c27b0" },
  ];

  return (
    <div style={{ margin: "20px" }}>
      <Slider {...settings}>
        {cards.map((card, idx) => (
          <div key={idx} style={{ padding: "0 10px" }}>
            <div
              style={{
                background: card.color,
                padding: "20px",
                borderRadius: "10px",
                color: "#fff",
                textAlign: "center",
                minHeight: "120px",
              }}
            >
              <h3>{card.title}</h3>
              <p style={{ fontSize: "24px", margin: 0 }}>{card.value}</p>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default DashboardCarousel;
