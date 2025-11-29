// src/App.jsx
import React, { useState, useContext, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProtectedRoute from "./components/ProtectedRoute";

import DocumentManagement from "./pages/DocumentManagement";
import Dashboard from "./pages/Dashboard";

import ActivityDashboard from "./pages/ActivityDashboard";
import TaskDashboard from "./pages/TaskDashboard";
import WeeklyPlan from "./pages/WeeklyPlan";

import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Users from "./pages/Users_Management/Users";
import Roles from "./pages/Users_Management/Roles";
import Clients from "./pages/Users_Management/Clients";

import Permissions from "./pages/Users_Management/Permissions";
import Login from "./components/Login";

import Activity from "./pages/planning/Activity";
import Material from "./pages/planning/Resource/Material";
import HumanResource from "./pages/planning/Resource/Human_resource";

import { DataProvider, DataContext } from "./context/DataContext";
import { ROLES } from "./constants/roles";

import "./styles/app.css";
import Register from "./components/Register";
import FinancialDashboard from "./pages/FinancialDashboard";

import PendingProjects from "./pages/PendingProjects";
import InProgressProjects from "./pages/InProgressProjects";
import CompletedProjects from "./pages/CompletedProjects";





function AppWrapper() {
    return (
        <DataProvider>
            <App />
        </DataProvider>
    );
}

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { currentUser, logout, darkMode } = useContext(DataContext);

    const handleToggleSidebar = () => setIsSidebarOpen((prev) => !prev);

    // 🌙 Apply "dark" class to body
    useEffect(() => {
        if (darkMode) document.body.classList.add("dark");
        else document.body.classList.remove("dark");
    }, [darkMode]);

    // Routes config
    const routesConfig = [

        { path: "/login", element: <Login />, public: true },
        { path: "/register", element: <Register />, public: true },
        { path: "/", element: <Dashboard />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/projects", element: <Projects />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/tasks", element: <Tasks />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
      
          { 
        path: "/activity-dashboard",
        element: <ActivityDashboard />,
        allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER]
    },


   { 
        path: "/weekly-plan",
        element: <WeeklyPlan />,
        allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER]
    },



    {
    path: "/task-dashboard",
    element: <TaskDashboard />,
    allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER]
},

{  path: "/pending", element: <Projects overrideList="pending" />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
{ path: "/in-progress", element: <Projects overrideList="in-progress" />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
{  path: "/completed", element: <Projects overrideList="completed" />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },



{
    path: "/financial-dashboard",
    element: <FinancialDashboard />,
    allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER]
},
        { path: "/planning/activity", element: <Activity />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/planning/resource/material", element: <Material />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/planning/resource/human-resource", element: <HumanResource />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/reports", element: <Reports />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/settings", element: <Settings />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/documents", element: <DocumentManagement />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.USER] },
        { path: "/users", element: <Users />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/roles", element: <Roles />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/permissions", element: <Permissions />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
        { path: "/clients", element: <Clients />, allowedRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
    ];

    return (
        <Router>
            <div className={`container ${darkMode ? "dark" : ""}`}>
                {currentUser && (
                    <div className={`layout-left ${darkMode ? "dark" : ""}`}>
                        <Sidebar isOpen={isSidebarOpen} darkMode={darkMode} />
                    </div>
                )}

                <div className={`main ${darkMode ? "dark" : ""}`}>
                    {currentUser && (
                        <Topbar
                            onToggleSidebar={handleToggleSidebar}
                            currentUser={currentUser}
                            logout={logout}
                            darkMode={darkMode}
                        />
                    )}
                    <div className={`content ${darkMode ? "dark" : ""}`}>
                        <Routes>
                            {routesConfig.map((route, idx) => {
                                if (route.public) {
                                    return <Route key={idx} path={route.path} element={route.element} />;
                                }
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
                            })}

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
