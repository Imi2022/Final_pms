import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import profilePic from "../images/prf.jpg";
import { FaSearch } from "react-icons/fa";

function Topbar({ onToggleSidebar }) {
  const { currentUser, setCurrentUser } = useContext(DataContext);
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
    // You can later connect this to an API or filter logic
  };

  return (
    <div
      className="topbar"
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "8px 16px",
        background: "#f9f9f9",
        alignItems: "center",
        borderBottom: "1px solid #ddd",
      }}
    >
      {/* Left: Sidebar Toggle + Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          onClick={onToggleSidebar}
          style={{
            fontSize: "16px",
            padding: "4px 6px",
            borderRadius: "4px",
            cursor: "pointer",
            background: "#eee",
            border: "none",
          }}
        >
          ☰
        </button>
        <span
          style={{
            fontWeight: 500,
            fontSize: "16px",
            color: "black",
          }}
        >
          <b>Ethiopia Artificial Intelligence Institute Project Management System</b>
        </span>
      </div>

      {/* Right: Search + Notifications + Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* 🔍 Search Bar + Button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "#fff",
            borderRadius: "20px",
            padding: "4px 10px",
            boxShadow: "0 0 3px rgba(0,0,0,0.1)",
          }}
        >
          <FaSearch style={{ color: "#777", marginRight: "6px" }} />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              fontSize: "13px",
              background: "transparent",
              width: "180px",
            }}
          />
          <button
            onClick={handleSearch}
            style={{
              marginLeft: "8px",
              padding: "6px 12px",
              borderRadius: "20px",
              border: "none",
              backgroundColor: "#007bff",
              color: "white",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 500,
              transition: "background 0.3s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#0056b3")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#007bff")
            }
          >
            Search
          </button>
        </div>

        {/* 🔔 Notifications */}
        <div style={{ position: "relative" }}>
          <button
            onClick={toggleNotifications}
            style={{
              fontSize: "16px",
              padding: "2px 6px",
              borderRadius: "50%",
              background: "#eee",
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
                background: "white",
                border: "1px solid #ccc",
                borderRadius: "4px",
                padding: "8px",
                minWidth: "250px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                zIndex: 100,
              }}
            >
              {notifications.length > 0 ? (
                notifications.map((note) => (
                  <div
                    key={note.id}
                    style={{
                      padding: "6px 0",
                      fontSize: "13px",
                      borderBottom: "1px solid #eee",
                      color: note.is_read ? "#999" : "#000",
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

        {/* 👤 Profile */}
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
              <span style={{ fontWeight: "500", fontSize: "14px" }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: "11px", color: "#555" }}>
                {currentUser.roles?.join(", ")}
              </span>
            </div>

            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "110%",
                  right: 0,
                  background: "white",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  zIndex: 100,
                  minWidth: "160px",
                  padding: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                {/* Settings Button */}
                <button
                  onClick={() => navigate("/settings")}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#eee",
                    cursor: "pointer",
                    fontWeight: 500,
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#ddd")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#eee")
                  }
                >
                  ⚙️ Settings
                </button>

                {/* Logout Button */}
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
                    fontWeight: 500,
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#d32f2f")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#f44336")
                  }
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
