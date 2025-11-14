// src/components/ProtectedRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";

function ProtectedRoute({ allowedRoles, children }) {
    const { currentUser } = useContext(DataContext);

    // 1️⃣ Redirect to login if not logged in
    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // 2️⃣ Redirect to home or show access denied if role not allowed
    if (!allowedRoles.includes(currentUser.role)) {
        return (
            <div style={{ padding: "40px", textAlign: "left" }}>
                <h2>Access Denied</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    // 3️⃣ Render the protected content
    return children;
}

export default ProtectedRoute;
