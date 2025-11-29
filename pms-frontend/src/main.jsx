import React from "react";
import ReactDOM from "react-dom/client";
import AppWrapper from "./App";
import { RBACProvider } from "./context/RBACContext"; 
import { DataProvider } from "./context/DataContext"; // if you use this
import "slick-carousel/slick/slick.css";       
import "slick-carousel/slick/slick-theme.css"; 

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <DataProvider>
      <RBACProvider>
        <AppWrapper />
      </RBACProvider>
    </DataProvider>
  </React.StrictMode>
);
