// src/pages/Settings.jsx
import React, { useContext, useState, useEffect } from "react";
import { DataContext } from "../context/DataContext";

function Settings() {
    const { theme, toggleTheme, notifications, toggleNotifications } = useContext(DataContext);

    // Account settings (local only, no need to store in context yet)
    const [name, setName] = useState("Admin User");
    const [email, setEmail] = useState("admin@example.com");

    // Privacy (local state for now)
    const [showProfile, setShowProfile] = useState(true);
    const [dataSharing, setDataSharing] = useState(false);

    const toggleShowProfile = () => setShowProfile(prev => !prev);
    const toggleDataSharing = () => setDataSharing(prev => !prev);

    const handleReset = () => {
        setName("Admin User");
        setEmail("admin@example.com");
        setShowProfile(true);
        setDataSharing(false);
    };

    return (
        <div style={styles.container}>
            <h2>Settings</h2>

            {/* Theme */}
            <div style={styles.section}>
                <h3>Theme</h3>
                <span>Current: {theme}</span>
                <button onClick={toggleTheme} style={styles.button}>Toggle Theme</button>
            </div>

            {/* Notifications */}
            <div style={styles.section}>
                <h3>Notifications</h3>
                <span>Status: {notifications ? "On" : "Off"}</span>
                <button onClick={toggleNotifications} style={styles.button}>Toggle Notifications</button>
            </div>

            {/* Account */}
            <div style={styles.section}>
                <h3>Account Settings</h3>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    style={styles.input}
                />
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    style={styles.input}
                />
            </div>

            {/* Privacy */}
            <div style={styles.section}>
                <h3>Privacy</h3>
                <div>
                    <span>Show Profile: {showProfile ? "Yes" : "No"}</span>
                    <button onClick={toggleShowProfile} style={styles.button}>Toggle</button>
                </div>
                <div>
                    <span>Data Sharing: {dataSharing ? "Yes" : "No"}</span>
                    <button onClick={toggleDataSharing} style={styles.button}>Toggle</button>
                </div>
            </div>

            {/* Reset */}
            <div style={styles.section}>
                <button onClick={handleReset} style={{ ...styles.button, backgroundColor: "#dc3545" }}>
                    Reset to Default
                </button>
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "25px",
    },
    section: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    button: {
        padding: "8px 12px",
        border: "none",
        borderRadius: "5px",
        backgroundColor: "#007bff",
        color: "#fff",
        cursor: "pointer",
        width: "150px",
    },
    input: {
        padding: "8px",
        borderRadius: "5px",
        border: "1px solid #ccc",
        width: "250px",
    },
};

export default Settings;
