import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import { ROLES } from "../constants/roles";
import logo from "../images/logo.png"; // ✅ make sure this image exists in your path
import "../styles/app.css"; // ✅ add styles here (see below)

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
  const { currentUser } = useContext(DataContext);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showPlanning, setShowPlanning] = useState(false);
  const [showResource, setShowResource] = useState(false);

  const toggleUserManagement = () => setShowUserManagement(!showUserManagement);
  const togglePlanning = () => setShowPlanning(!showPlanning);
  const toggleResource = (e) => {
    e.stopPropagation();
    setShowResource(!showResource);
  };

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
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "6px 8px",
    fontWeight: "bold",
    fontSize: "13px",
    textAlign: "left",
    width: "100%",
    color: "#000",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  const isAdminOrPM = currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.PROJECT_MANAGER;
  const isAssignedUser = currentUser.role === ROLES.USER || currentUser?.isAssigned;

  return (
  <div
  className={`sidebar ${isOpen ? "open" : "collapsed"}`}
  style={{
    width: isOpen ? "220px" : "60px",
    transition: "width 0.3s ease",
    background: "#ffffff", // ✅ put quotes around it
    height: "100vh",
    overflowX: "hidden",
    padding: "10px 0",
  }}
>
      {/* ✅ Logo Section */}
      <div className="sidebar-logo">
        <img
          src={logo}
          alt="App Logo"
          className={`logo-img ${isOpen ? "expanded" : "collapsed"}`}
        />
      </div>

      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {/* Dashboard */}
        <li>
          <Link
            to="/"
            style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
            title="Dashboard"
          >
            <FaTachometerAlt size={18} />
            <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Dashboard</span>
          </Link>
        </li>

        {/* Projects */}
        {isAdminOrPM && (
          <li>
            <Link
              to="/projects"
              style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
              title="Projects"
            >
              <FaProjectDiagram size={18} />
              <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Projects</span>
            </Link>
          </li>
        )}

        {/* Users Management */}
        {currentUser.role === ROLES.ADMIN && (
          <li>
            <button onClick={toggleUserManagement} style={buttonBaseStyle} title="Users Management">
              <div style={{ display: "flex", alignItems: "center" }}>
                <FaUsers size={18} />
                <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Users Management</span>
              </div>
              {isOpen && <span style={arrowStyle(showUserManagement)}>&#9654;</span>}
            </button>
            <ul style={dropdownStyle(showUserManagement)}>
              <li>
                <Link to="/users" style={{ display: "flex", alignItems: "center", color: "blue", padding: "4px 0 4px 24px" }} title="Users">
                  Users
                </Link>
              </li>
              <li>
                <Link to="/roles" style={{ display: "flex", alignItems: "center", color: "blue", padding: "4px 0 4px 24px" }} title="Roles">
                  Roles
                </Link>
              </li>
            </ul>
          </li>
        )}

        {/* Planning */}
        {(isAdminOrPM || isAssignedUser) && (
          <li>
            <button onClick={togglePlanning} style={buttonBaseStyle} title="Planning">
              <div style={{ display: "flex", alignItems: "center" }}>
                <FaCalendarAlt size={18} />
                <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Planning</span>
              </div>
              {isOpen && <span style={arrowStyle(showPlanning)}>&#9654;</span>}
            </button>
            <ul style={dropdownStyle(showPlanning)}>
              <li>
                <Link
                  to="/planning/activity"
                  style={{ display: "flex", alignItems: "center", color: "blue", padding: "4px 0 4px 24px" }}
                  title="Activity"
                >
                  Activity
                </Link>
              </li>
              <li>
                <Link
                  to="/planning/Resource/human-resource"
                  style={{ display: "flex", alignItems: "center", color: "blue", padding: "4px 0 4px 24px" }}
                  title="Human Resource"
                >
                  Human Resource
                </Link>
              </li>
              <li>
                <Link
                  to="/planning/Resource/material"
                  style={{ display: "flex", alignItems: "center", color: "blue", padding: "4px 0 4px 24px" }}
                  title="Material"
                >
                  Material
                </Link>
              </li>
            </ul>
          </li>
        )}

        {/* Tasks */}
        <li>
          <Link
            to="/tasks"
            style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
            title="Tasks"
          >
            <FaTasks size={18} />
            <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Tasks</span>
          </Link>
        </li>

        {/* Reports */}
        <li>
          <Link
            to="/reports"
            style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
            title="Reports"
          >
            <FaClipboardList size={18} />
            <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Reports</span>
          </Link>
        </li>

        {/* Document Management */}
        <li>
          <Link
            to="/documents"
            style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
            title="Document Management"
          >
            <FaFileAlt size={18} />
            <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Document_Mgmt</span>
          </Link>
        </li>

        {/* Minute */}
        <li>
          <Link
            to="/Minute"
            style={{ display: "flex", alignItems: "center", padding: "8px", whiteSpace: "nowrap" }}
            title="Minute"
          >
            <FaCogs size={18} />
            <span style={{ display: isOpen ? "inline" : "none", marginLeft: "8px" }}>Minute</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;
