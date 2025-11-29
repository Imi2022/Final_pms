import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import profilePic from "../images/prf.jpg";
import { FaSearch } from "react-icons/fa";

function Topbar({ onToggleSidebar }) {
  const { currentUser, setCurrentUser, darkMode } = useContext(DataContext);
  const navigate = useNavigate();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    setCurrentUser(null);
    navigate("/login");
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(
        `http://localhost:5000/api/notifications?userId=${currentUser.id}`
      );
      const data = await res.json();
      const notificationsArray = Array.isArray(data)
        ? data
        : Array.isArray(data.notifications)
        ? data.notifications
        : [];
      setNotifications(notificationsArray.filter((n) => !n.is_read));
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const toggleNotifications = async () => {
    const newState = !showNotifications;
    setShowNotifications(newState);

    if (newState && currentUser && notifications.length > 0) {
      try {
        await fetch(`http://localhost:5000/api/notifications/mark-read`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUser.id }),
        });
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, is_read: true }))
        );
      } catch (err) {
        console.error("Error marking notifications as read:", err);
      }
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
    }
  }, [currentUser]);

  const handleSearch = () => {
    console.log("Searching for:", searchQuery);
  };

  return (
    <div
      className="topbar"
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "8px 16px",
        background: darkMode ? "#1e1e1e" : "#f9f9f9",
        color: darkMode ? "#fff" : "#000",
        alignItems: "center",
        borderBottom: darkMode ? "1px solid #444" : "1px solid #ddd",
      }}
    >
      {/* Sidebar Toggle + Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          onClick={onToggleSidebar}
          style={{
            fontSize: "16px",
            padding: "4px 6px",
            borderRadius: "4px",
            cursor: "pointer",
            background: darkMode ? "#333" : "#eee",
            color: darkMode ? "#fff" : "#000",
            border: "none",
          }}
        >
          ☰
        </button>

        <span
          style={{
            fontWeight: 500,
            fontSize: "16px",
            color: darkMode ? "#fff" : "#000",
          }}
        >
         <h1></h1> <b>Project Management And Task Tracking system</b> <h1 />
        </span>
      </div>

      {/* Right Section */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        
        {/* Search Box */}
      
        {/* Notifications */}
        <div style={{ position: "relative" }}>
          <button
            onClick={toggleNotifications}
            style={{
              fontSize: "16px",
              padding: "2px 6px",
              borderRadius: "50%",
              background: darkMode ? "#333" : "#eee",
              color: darkMode ? "#fff" : "#000",
              border: "none",
              cursor: "pointer",
              position: "relative",
            }}
          >
            🔔
            {notifications.some((n) => !n.is_read) && (
              <span
                style={{
                  position: "absolute",
                  top: "-4px",
                  right: "-4px",
                  background: "red",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: "bold",
                  borderRadius: "50%",
                  width: "16px",
                  height: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {notifications.filter((n) => !n.is_read).length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "110%",
                right: 0,
                background: darkMode ? "#222" : "white",
                border: darkMode ? "1px solid #555" : "1px solid #ccc",
                borderRadius: "4px",
                padding: "8px",
                minWidth: "250px",
                boxShadow: darkMode
                  ? "0 2px 8px #000"
                  : "0 2px 8px rgba(0,0,0,0.15)",
                zIndex: 100,
                color: darkMode ? "#fff" : "#000",
              }}
            >
              {notifications.length > 0 ? (
                notifications.map((note) => (
                  <div
                    key={note.id}
                    style={{
                      padding: "6px 0",
                      fontSize: "13px",
                      borderBottom: darkMode
                        ? "1px solid #444"
                        : "1px solid #eee",
                      color: note.is_read
                        ? darkMode
                          ? "#777"
                          : "#999"
                        : "#ffd700",
                    }}
                  >
                    {note.message}
                  </div>
                ))
              ) : (
                <div style={{ padding: "6px 0", fontSize: "13px" }}>
                  No notifications
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        {currentUser && (
          <div
            onClick={() => setShowDropdown(!showDropdown)}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              position: "relative",
            }}
          >
            <img
              src={profilePic}
              alt="Profile"
              style={{ width: "32px", height: "32px", borderRadius: "50%" }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontWeight: "500", fontSize: "14px", color: darkMode ? "#fff" : "#000" }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: "11px", color: darkMode ? "#bbb" : "#555" }}>
                {currentUser.roles?.join(", ")}
              </span>
            </div>

            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "110%",
                  right: 0,
                  background: darkMode ? "#222" : "white",
                  border: darkMode ? "1px solid #444" : "1px solid #ccc",
                  borderRadius: "8px",
                  boxShadow: darkMode
                    ? "0 2px 8px #000"
                    : "0 2px 8px rgba(0,0,0,0.15)",
                  zIndex: 100,
                  minWidth: "160px",
                  padding: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  color: darkMode ? "#fff" : "#000",
                }}
              >
                {/* Settings */}
                <button
                  onClick={() => navigate("/settings")}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: darkMode ? "#333" : "#eee",
                    color: darkMode ? "#fff" : "#000",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  ⚙️ Settings
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#f44336",
                    color: "white",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  🔒 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Topbar;
