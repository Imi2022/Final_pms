import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import { ROLES } from "../constants/roles";
import logo from "../images/logo.png";
import "../styles/app.css";

import {
  FaTachometerAlt,
  FaProjectDiagram,
  FaUsers,
  FaTasks,
  FaClipboardList,
  FaCogs,
  FaFileAlt,
  FaCalendarAlt
} from "react-icons/fa";

function Sidebar({ isOpen }) {
  const { currentUser, darkMode } = useContext(DataContext);

  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showPlanning, setShowPlanning] = useState(false);

  const toggleUserManagement = () => setShowUserManagement(!showUserManagement);
  const togglePlanning = () => setShowPlanning(!showPlanning);

  const arrowStyle = (open) => ({
    display: "inline-block",
    marginLeft: "8px",
    fontSize: "12px",
    transition: "transform 0.3s ease",
    transform: open ? "rotate(90deg)" : "rotate(0deg)",
  });

  const dropdownStyle = (open) => ({
    listStyle: "none",
    paddingLeft: "16px",
    maxHeight: open ? "500px" : "0",
    overflow: "hidden",
    transition: "max-height 0.3s ease",
  });

  const buttonBaseStyle = {
    border: "none",
    background: darkMode ? "#1e1e1e" : "#ffffff",
    color: darkMode ? "#fff" : "#000",
    cursor: "pointer",
    padding: "6px 8px",
    fontWeight: "bold",
    fontSize: "13px",
    textAlign: "left",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  const linkStyle = {
    display: "flex",
    alignItems: "center",
    padding: "8px",
    whiteSpace: "nowrap",
    color: darkMode ? "#e0e0e0" : "#000",
    textDecoration: "none",
    transition: "0.2s",
  };

  const linkHover = {
    background: darkMode ? "#333" : "#f0f0f0",
  };

  const isAdminOrPMOrSuper = [ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.SUPER_ADMIN].includes(currentUser.role);
  const isAssignedUserOrSuper = [ROLES.USER, ROLES.SUPER_ADMIN].includes(currentUser.role);

  return (
    <div
      className={`sidebar ${isOpen ? "open" : "collapsed"} ${darkMode ? "dark" : ""}`}
      style={{
        width: isOpen ? "240px" : "90px",
        transition: "width 0.3s ease",
        background: darkMode ? "#121212" : "#ffffff",
        height: "100vh",
        overflowX: "hidden",
        padding: "10px 0",
        color: darkMode ? "#fff" : "#000",
        borderRight: darkMode ? "1px solid #333" : "1px solid #ddd",
      }}
    >
      {/* Logo Section */}
     <div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  }}
>
  <img
    src={logo}
    alt="App Logo"
    className={`logo-img ${isOpen ? "expanded" : "collapsed"}`}
    style={{
      width: isOpen ? "80px" : "40px",
      transition: "0.3s",
    }}
  />

  {/* TEXT UNDER THE LOGO */}
  <span
    style={{
      fontSize: isOpen ? "14px" : "0px",
      fontWeight: "bold",
      marginTop: "5px",
      transition: "0.3s",
      whiteSpace: "nowrap",
      padding: "10px"
    }}
  > 
    ETHIOPIAN ARTIFICIAL      <br />
      <br />
             INTELLIGENCE INSTITUTE
  </span>
</div>

   {/* divider  */} 

<div style={{ width: "100%", height: "2px", background: "#ddd", margin: "20px 0" }}></div>


      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {/* Dashboard */}
        <li>
          <Link
            to="/"
            style={linkStyle}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, linkHover)}
            onMouseLeave={(e) => Object.assign(e.currentTarget.style, { background: "transparent" })}
            title="Dashboard"
          >
            <FaTachometerAlt size={18} color={darkMode ? "#fff" : "#000"} />
            {isOpen && <span style={{ marginLeft: "8px" }}>Dashboard</span>}
          </Link>
        </li>

        {/* Projects */}
        {isAdminOrPMOrSuper && (
          <li>
            <Link
              to="/projects"
              style={linkStyle}
              onMouseEnter={(e) => Object.assign(e.currentTarget.style, linkHover)}
              onMouseLeave={(e) => Object.assign(e.currentTarget.style, { background: "transparent" })}
              title="Projects"
            >
              <FaProjectDiagram size={18} color={darkMode ? "#fff" : "#000"} />
              {isOpen && <span style={{ marginLeft: "8px" }}>Projects</span>}
            </Link>
          </li>
        )}

        {/* Users Management */}
        {isAdminOrPMOrSuper && (
          <li>
            <button onClick={toggleUserManagement} style={buttonBaseStyle}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <FaUsers size={18} color={darkMode ? "#fff" : "#000"} />
                {isOpen && <span style={{ marginLeft: "8px" }}>Users Management</span>}
              </div>
              {isOpen && <span style={arrowStyle(showUserManagement)}>&#9654;</span>}
            </button>

            <ul style={dropdownStyle(showUserManagement)}>
              <li>
                <Link to="/users" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Users</Link>
              </li>
              <li>
                <Link to="/roles" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Roles</Link>
              </li>
              
              <li>
        <Link to="/clients" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>
          Clients
        </Link>
      </li>
            </ul>
          </li>
        )}

        {/* Planning */}
        {(isAdminOrPMOrSuper || isAssignedUserOrSuper) && (
          <li>
            <button onClick={togglePlanning} style={buttonBaseStyle}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <FaCalendarAlt size={18} color={darkMode ? "#fff" : "#000"} />
                {isOpen && <span style={{ marginLeft: "8px" }}>Planning</span>}
              </div>
              {isOpen && <span style={arrowStyle(showPlanning)}>&#9654;</span>}
            </button>

            <ul style={dropdownStyle(showPlanning)}>
              <li>
                <Link to="/planning/activity" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Activity</Link>
              </li>
              <li>
                <Link to="/planning/resource/human-resource" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Human Resource</Link>
              </li>
              <li>
                <Link to="/planning/resource/material" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Material</Link>
              </li>
               <li>
                <Link to="/time-budget" style={{ ...linkStyle, paddingLeft: "25px", color: "blue" }}>Time and Budget</Link>
              </li>
            </ul>
          </li>
        )}




 {/* Tasks */}
        <li>
          <Link
            to="/tasks"
            style={linkStyle}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, linkHover)}
            onMouseLeave={(e) => Object.assign(e.currentTarget.style, { background: "transparent" })}
            title="Tasks"
          >
            
            <FaTasks size={18} color={darkMode ? "#fff" : "#000"} />
            {isOpen && <span style={{ marginLeft: "8px" }}>Tasks</span>}
          </Link>
        </li>


    {/* Financial Management */}
{isAdminOrPMOrSuper && (
  <li>
    <Link
      to="/financial-dashboard"
      style={linkStyle}
      onMouseEnter={(e) =>
        Object.assign(e.currentTarget.style, linkHover)
      }
      onMouseLeave={(e) =>
        Object.assign(e.currentTarget.style, { background: "transparent" })
      }
      title="Financial Management"
    >
      <FaClipboardList size={18} color={darkMode ? "#fff" : "#000"} />
      {isOpen && <span style={{ marginLeft: "8px" }}> Financial Management</span>}
    </Link>
  </li>
)}
        {/* Document Management */}
        <li>
          <Link to="/documents" style={linkStyle} title="Document Management">
            <FaFileAlt size={18} color={darkMode ? "#fff" : "#000"} />
            {isOpen && <span style={{ marginLeft: "8px" }}>Document Management</span>}
          </Link>
        </li>

        {/* Minute */}
        <li>
          <Link to="/Minute" style={linkStyle} title="Minute">
            <FaCogs size={18} color={darkMode ? "#fff" : "#000"} />
            {isOpen && <span style={{ marginLeft: "8px" }}>Minute</span>}
          </Link>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;
