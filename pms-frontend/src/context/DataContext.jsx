import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

// ========================
// CREATE CONTEXT
// ========================
export const DataContext = createContext();

// ========================
// PROVIDER COMPONENT
// ========================
export const DataProvider = ({ children }) => {
  // ========================
  // CURRENT USER
  // ========================
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("currentUser");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const logout = () => setCurrentUser(null);

  useEffect(() => {
    if (currentUser) localStorage.setItem("currentUser", JSON.stringify(currentUser));
    else localStorage.removeItem("currentUser");
  }, [currentUser]);

  // ========================
  // STATES
  // ========================
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [humanResources, setHumanResources] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem("dashboardTheme") || "light");
  const [notifications, setNotifications] = useState(() => {
    const stored = localStorage.getItem("notifications");
    try {
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // ========================
  // BASE URL & API ROUTES
  // ========================
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const API = {
    PERMISSIONS: `${BASE_URL}/api/permissions`,
    ROLES: `${BASE_URL}/api/roles`,
    USERS: `${BASE_URL}/api/users`,
    PROJECTS: `${BASE_URL}/api/projects`,
    TASKS: `${BASE_URL}/api/tasks`,
    ACTIVITIES: `${BASE_URL}/api/activities`,
    NOTIFICATIONS: `${BASE_URL}/api/notifications`,
    HUMAN_RESOURCES: `${BASE_URL}/api/human_resources`,
  };

  // ========================
  // AUTH FUNCTION
  // ========================
  const loginUser = async (email, password) => {
    try {
      const res = await axios.post(`${BASE_URL}/api/auth/login`, { email, password });
      if (res.data && res.data.user) {
        setCurrentUser(res.data.user);
        localStorage.setItem("currentUser", JSON.stringify(res.data.user));
        return { success: true, data: res.data.user };
      } else {
        return { success: false, error: "Invalid response from server" };
      }
    } catch (err) {
      console.error("Login error:", err);
      return { 
        success: false, 
        error: err.response?.data?.message || "Invalid email or password" 
      };
    }
  };

// ========================
// HELPER: CALCULATE COMPLETION %  (FULLY FIXED)
// ========================
const calculateProjectCompletion = (projectId) => {
  const projectActivities = activities.filter(a => a.project_id === projectId);
  if (!projectActivities.length) return 0;

  // Total weight for all activities (default 1 if missing)
  const totalWeight = projectActivities.reduce(
    (sum, a) => sum + (a.weight ? Number(a.weight) : 1),
    0
  );

  // Completed weight (case-insensitive)
  const completedWeight = projectActivities
    .filter(a => a.status && a.status.toLowerCase() === "completed")
    .reduce(
      (sum, a) => sum + (a.weight ? Number(a.weight) : 1),
      0
    );

  return totalWeight > 0
    ? Math.round((completedWeight / totalWeight) * 100)
    : 0;
};


  // ========================
  // FETCH FUNCTIONS
  // ========================
  const fetchPermissions = async () => {
    try {
      const res = await axios.get(API.PERMISSIONS);
      setPermissions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch permissions:", err);
      setPermissions([]);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get(API.ROLES);
      setRoles(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Failed to fetch roles:", err);
      setRoles([]);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(API.USERS);
      setUsers(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setUsers([]);
    }
  };

  const fetchActivities = async () => {
    try {
      const res = await axios.get(API.ACTIVITIES);
      setActivities(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Failed to fetch activities:", err);
      setActivities([]);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await axios.get(API.PROJECTS);
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      // Calculate completion %
      const updated = data.map(p => ({
        ...p,
        completion_percent: calculateProjectCompletion(p.project_id),
      }));
      setProjects(updated);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
      setProjects([]);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API.TASKS);
      setTasks(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setTasks([]);
    }
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await axios.get(`${API.NOTIFICATIONS}?userId=${currentUser.id}`);
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      setNotifications(data.filter(n => !n.is_read));
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setNotifications([]);
    }
  };

  const fetchHumanResources = async () => {
    try {
      const res = await axios.get(API.HUMAN_RESOURCES);
      setHumanResources(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch human resources:", err);
      setHumanResources([]);
    }
  };

  const fetchHumanResourcesByActivity = async (activity_id) => {
    try {
      const res = await axios.get(`${API.HUMAN_RESOURCES}/activity/${activity_id}`);
      return Array.isArray(res.data) ? res.data : [];
    } catch (err) {
      console.error("Failed to fetch human resources by activity:", err);
      return [];
    }
  };

  // ========================
  // PROJECT CRUD FUNCTIONS
  // ========================
  const addProject = async (projectData) => {
    if (!projectData?.title || !projectData?.manager) 
      return { success: false, error: "Title and manager are required." };

    try {
      const payload = {
        ...projectData,
        manager: parseInt(projectData.manager, 10),
        created_by: currentUser?.id || null,
        status: projectData.status || "pending",
      };

      const res = await axios.post(API.PROJECTS, payload);
      setProjects(prev => [...prev, { ...res.data.data, completion_percent: 0 }]);
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error("Add project error:", err);
      return { success: false, error: err.response?.data?.error || "Failed to add project." };
    }
  };

  const updateProject = async (id, projectData) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      const payload = {
        ...projectData,
        manager: projectData.manager ? parseInt(projectData.manager, 10) : undefined,
      };
      const res = await axios.put(`${API.PROJECTS}/${id}`, payload);
      setProjects(prev => prev.map(p => (p.project_id === id ? { ...res.data.data, completion_percent: calculateProjectCompletion(id) } : p)));
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error("Update project error:", err);
      return { success: false, error: err.response?.data?.error || "Failed to update project." };
    }
  };

  const deleteProject = async (id) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      await axios.delete(`${API.PROJECTS}/${id}`);
      setProjects(prev => prev.filter(p => p.project_id !== id));
      return { success: true, data: null };
    } catch (err) {
      console.error("Delete project error:", err);
      return { success: false, error: err.response?.data?.error || "Failed to delete project." };
    }
  };

  // ========================
  // ACTIVITY CRUD FUNCTIONS
  // ========================
  const addActivity = async (activityData) => {
    if (!activityData?.title || !activityData?.taskId) 
      return { success: false, error: "Title and taskId required." };
    try {
      const res = await axios.post(API.ACTIVITIES, activityData);
      setActivities(prev => [...prev, res.data.data]);
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error("Add activity error:", err);
      return { success: false, error: err.response?.data?.message || "Failed to add activity." };
    }
  };

  const updateActivity = async (id, activityData) => {
    if (!id || !activityData?.title || !activityData?.taskId)
      return { success: false, error: "ID, title, and taskId required." };
    try {
      const res = await axios.put(`${API.ACTIVITIES}/${id}`, activityData);
      setActivities(prev => prev.map(a => (a.activity_id === id ? res.data.data : a)));
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error("Update activity error:", err);
      return { success: false, error: err.response?.data?.message || "Failed to update activity." };
    }
  };

  const deleteActivity = async (id) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      await axios.delete(`${API.ACTIVITIES}/${id}`);
      setActivities(prev => prev.filter(a => a.activity_id !== id));
      return { success: true, data: null };
    } catch (err) {
      console.error("Delete activity error:", err);
      return { success: false, error: err.response?.data?.message || "Failed to delete activity." };
    }
  };

  // ========================
  // UPDATE PROJECT COMPLETION ON ACTIVITIES CHANGE
  // ========================
  useEffect(() => {
    setProjects(prevProjects =>
      prevProjects.map(p => ({
        ...p,
        completion_percent: calculateProjectCompletion(p.project_id),
      }))
    );
  }, [activities]);

  // ========================
  // THEME & NOTIFICATIONS
  // ========================
  const toggleTheme = () => setTheme(prev => (prev === "light" ? "dark" : "light"));
  const toggleNotifications = () => setNotifications([]);

  useEffect(() => {
    localStorage.setItem("dashboardTheme", theme);
    document.body.style.backgroundColor = theme === "light" ? "#f0f2f5" : "#1a1a1a";
    document.body.style.color = theme === "light" ? "#000" : "#fff";
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  // ========================
  // INITIAL DATA LOAD
  // ========================

useEffect(() => {
  const loadInitialData = async () => {
    try {
      // 1️⃣ Fetch activities first
      await fetchActivities();

      // 2️⃣ Then fetch projects (completion % will be correct)
      await fetchProjects();

      // 3️⃣ Fetch other data (can be parallel)
      fetchPermissions();
      fetchRoles();
      fetchUsers();
      fetchTasks();
      fetchNotifications();
    } catch (err) {
      console.error("Error loading initial data:", err);
    }
  };

  loadInitialData();
}, []);

  // ========================
  // PROVIDER RETURN
  // ========================
  return (
    <DataContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        logout,
        loginUser,
        permissions,
        roles,
        users,
        projects,
        tasks,
        setTasks,
        activities,
        setActivities,
        humanResources,
        fetchHumanResources,
        fetchHumanResourcesByActivity,
        addProject,
        updateProject,
        deleteProject,
        addActivity,
        updateActivity,
        deleteActivity,
        fetchPermissions,
        fetchRoles,
        fetchUsers,
        fetchProjects,
        fetchTasks,
        fetchActivities,
        theme,
        toggleTheme,
        notifications,
        toggleNotifications,
        fetchNotifications,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
