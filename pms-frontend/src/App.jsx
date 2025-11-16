// src/App.jsx
import React, { useState, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProtectedRoute from "./components/ProtectedRoute";

import DocumentManagement from "./pages/DocumentManagement";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Users from "./pages/Users_Management/Users";
import Roles from "./pages/Users_Management/Roles";
import Permissions from "./pages/Users_Management/Permissions";
import Login from "./components/Login";

import Activity from "./pages/planning/Activity";
import Material from "./pages/planning/Resource/Material";
import HumanResource from "./pages/planning/Resource/Human_resource";

import { DataProvider, DataContext } from "./context/DataContext";
import { ROLES } from "./constants/roles";

import "./styles/app.css";

function AppWrapper() {
    return (
        <DataProvider>
            <App />
        </DataProvider>
    );
}

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { currentUser, logout } = useContext(DataContext);

    const handleToggleSidebar = () => setIsSidebarOpen((prev) => !prev);

    // ✅ Include SUPER_ADMIN in all protected routes
    const routesConfig = [
        { path: "/login", element: <Login />, public: true },
        { path: "/", element: <Dashboard />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/projects", element: <Projects />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/tasks", element: <Tasks />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/planning/activity", element: <Activity />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/planning/resource/material", element: <Material />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/planning/resource/human-resource", element: <HumanResource />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/reports", element: <Reports />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/settings", element: <Settings />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/documents", element: <DocumentManagement />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/users", element: <Users />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/roles", element: <Roles />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/permissions", element: <Permissions />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
    ];

    return (
        <Router>
            <div className="container">
                {/* Sidebar */}
                {currentUser && (
                    <div className="layout-left">
                        <Sidebar isOpen={isSidebarOpen} />
                    </div>
                )}

                {/* Topbar + Main content */}
                <div className="main">
                    {currentUser && (
                        <Topbar
                            onToggleSidebar={handleToggleSidebar}
                            currentUser={currentUser}
                            logout={logout}
                        />
                    )}
                    <div className="content">
                        <Routes>
                            {routesConfig.map((route, idx) => {
                                if (route.public) {
                                    return <Route key={idx} path={route.path} element={route.element} />;
                                } else {
                                    return (
                                        <Route
                                            key={idx}
                                            path={route.path}
                                            element={
                                                <ProtectedRoute allowedRoles={route.allowedRoles}>
                                                    {route.element}
                                                </ProtectedRoute>
                                            }
                                        />
                                    );
                                }
                            })}

                            {/* Fallback */}
                            <Route
                                path="*"
                                element={<Navigate to={currentUser ? "/" : "/login"} replace />}
                            />
                        </Routes>
                    </div>
                </div>
            </div>
        </Router>
    );
}

export default AppWrapper;
