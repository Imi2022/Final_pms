import React from "react";
import ReactDOM from "react-dom/client";
import AppWrapper from "./App";
import "slick-carousel/slick/slick.css";       // Slick CSS
import "slick-carousel/slick/slick-theme.css"; // Slick Theme CSS

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <React.StrictMode>
        <AppWrapper />
    </React.StrictMode>
);
