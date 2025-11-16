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
  // BASE URL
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
  // STATES
  // ========================
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem("currentUser");
    return stored ? JSON.parse(stored) : null;
  });
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState(() => {
    const stored = localStorage.getItem("activities");
    try {
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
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
  const [loading, setLoading] = useState(true);

  // ========================
  // LOGIN & LOGOUT
  // ========================
  const loginUser = async (email, password) => {
    try {
      const res = await axios.post(`${BASE_URL}/api/auth/login`, { email, password });

      if (res.data?.token) {
        localStorage.setItem("token", res.data.token);
      }

      if (res.data?.user) {
        setCurrentUser(res.data.user);
        localStorage.setItem("currentUser", JSON.stringify(res.data.user));
      }

      return { success: true, data: res.data.user };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || "Invalid email or password",
      };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
  };

  useEffect(() => {
    if (currentUser) localStorage.setItem("currentUser", JSON.stringify(currentUser));
    else localStorage.removeItem("currentUser");
  }, [currentUser]);

  // ========================
  // THEME & NOTIFICATIONS
  // ========================
  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));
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
  // AXIOS INTERCEPTOR
  // ========================
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("token");
        if (!token) {
          logout(); // auto logout if token missing
        } else {
          config.headers.Authorization = `Bearer ${token}`;
        }
        config.headers["Content-Type"] = "application/json";
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => axios.interceptors.request.eject(interceptor);
  }, []);

  // ========================
  // HELPERS
  // ========================
  const calculateProjectCompletion = (projectId, activitiesList = activities) => {
    const projectActivities = activitiesList.filter((a) => a.project_id === projectId);
    if (!projectActivities.length) return 0;

    const totalWeight = projectActivities.reduce((sum, a) => sum + (a.weight ? Number(a.weight) : 1), 0);
    const completedWeight = projectActivities
      .filter((a) => a.status?.toLowerCase() === "completed")
      .reduce((sum, a) => sum + (a.weight ? Number(a.weight) : 1), 0);

    return totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;
  };

  // ========================
  // FETCH FUNCTIONS
  // ========================
  const fetchPermissions = async () => {
    try {
      const res = await axios.get(API.PERMISSIONS);
      setPermissions(Array.isArray(res.data) ? res.data : []);
    } catch {
      setPermissions([]);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get(API.ROLES);
      setRoles(Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      setRoles([]);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(API.USERS);
      setUsers(Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      setUsers([]);
    }
  };

  const fetchActivities = async () => {
    try {
      const res = await axios.get(API.ACTIVITIES);
      const data = Array.isArray(res.data) ? res.data : [];
      setActivities(data);
      localStorage.setItem("activities", JSON.stringify(data));
      return data;
    } catch {
      setActivities([]);
      return [];
    }
  };

  const fetchProjects = async (activitiesList = activities) => {
    try {
      const res = await axios.get(API.PROJECTS);
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      const updated = data.map((p) => ({
        ...p,
        completion_percent: calculateProjectCompletion(p.project_id, activitiesList),
      }));
      setProjects(updated);
    } catch {
      setProjects([]);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API.TASKS);
      setTasks(Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      setTasks([]);
    }
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await axios.get(`${API.NOTIFICATIONS}?userId=${currentUser.id}`);
      const data = Array.isArray(res.data.data) ? res.data.data : [];
      setNotifications(data.filter((n) => !n.is_read));
    } catch {
      setNotifications([]);
    }
  };

  const fetchHumanResources = async () => {
    try {
      const res = await axios.get(API.HUMAN_RESOURCES);
      setHumanResources(Array.isArray(res.data) ? res.data : []);
    } catch {
      setHumanResources([]);
    }
  };

  const fetchHumanResourcesByActivity = async (activity_id) => {
    try {
      const res = await axios.get(`${API.HUMAN_RESOURCES}/activity/${activity_id}`);
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  };

  // ========================
  // CRUD OPERATIONS
  // ========================
  const addRole = async (payload) => {
    if (!payload?.name || !payload?.permissions) return { success: false, error: "Role name and permissions are required." };
    try {
      const res = await axios.post(API.ROLES, payload);
      await fetchRoles();
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to add role." };
    }
  };

  const updateRole = async (roleId, payload) => {
    if (!roleId || !payload?.name || !payload?.permissions) return { success: false, error: "Role ID, name, and permissions are required." };
    try {
      const res = await axios.put(`${API.ROLES}/${roleId}`, payload);
      await fetchRoles();
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to update role." };
    }
  };

  const deleteRole = async (roleId) => {
    if (!roleId) return { success: false, error: "Role ID required." };
    try {
      await axios.delete(`${API.ROLES}/${roleId}`);
      await fetchRoles();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to delete role." };
    }
  };

  const addUser = async (userData) => {
    if (!userData?.full_name || !userData?.email || !userData?.password)
      return { success: false, error: "Full name, email, and password are required." };
    try {
      const res = await axios.post(API.USERS, userData);
      await fetchUsers();
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to add user." };
    }
  };

  const updateUser = async (id, userData) => {
    if (!id) return { success: false, error: "User ID required." };
    try {
      const res = await axios.put(`${API.USERS}/${id}`, userData);
      await fetchUsers();
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to update user." };
    }
  };

  const deleteUser = async (id) => {
    if (!id) return { success: false, error: "User ID required." };
    try {
      await axios.delete(`${API.USERS}/${id}`);
      await fetchUsers();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to delete user." };
    }
  };

  const addProject = async (projectData) => {
    if (!projectData?.title || !projectData?.manager) return { success: false, error: "Title and manager are required." };
    try {
      const payload = { ...projectData, manager: Number(projectData.manager), created_by: currentUser?.id || null, status: projectData.status || "pending" };
      const res = await axios.post(API.PROJECTS, payload);
      await fetchProjects();
      return { success: true, data: res.data.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to add project." };
    }
  };

  const updateProject = async (id, projectData) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      const payload = { ...projectData, manager: projectData.manager ? Number(projectData.manager) : undefined };
      const res = await axios.put(`${API.PROJECTS}/${id}`, payload);
      await fetchProjects();
      return { success: true, data: res.data.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to update project." };
    }
  };

  const deleteProject = async (id) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      await axios.delete(`${API.PROJECTS}/${id}`);
      await fetchProjects();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to delete project." };
    }
  };

  const addActivity = async (activityData) => {
    if (!activityData?.activity_name || !activityData?.project_id)
      return { success: false, error: "Activity name and project_id are required." };
    try {
      const payload = { ...activityData, project_id: Number(activityData.project_id), weight: Number(activityData.weight || 1), status: activityData.status || "pending", created_by: currentUser?.id || null };
      const res = await axios.post(API.ACTIVITIES, payload);
      const latestActivities = await fetchActivities();
      await fetchProjects(latestActivities);
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to add activity." };
    }
  };

  const updateActivity = async (id, activityData) => {
    if (!id || !activityData?.activity_name || !activityData?.project_id)
      return { success: false, error: "ID, activity_name, and project_id required." };
    try {
      const payload = { ...activityData, project_id: Number(activityData.project_id), weight: Number(activityData.weight || 1), status: activityData.status || "pending" };
      const res = await axios.put(`${API.ACTIVITIES}/${id}`, payload);
      const latestActivities = await fetchActivities();
      await fetchProjects(latestActivities);
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to update activity." };
    }
  };

  const deleteActivity = async (id) => {
    if (!id) return { success: false, error: "ID required." };
    try {
      await axios.delete(`${API.ACTIVITIES}/${id}`);
      const latestActivities = await fetchActivities();
      await fetchProjects(latestActivities);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to delete activity." };
    }
  };

  // ========================
  // INITIAL DATA LOAD
  // ========================
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const activitiesData = await fetchActivities();
        await fetchProjects(activitiesData);
        await Promise.all([fetchPermissions(), fetchRoles(), fetchUsers(), fetchTasks(), fetchNotifications()]);
      } catch (err) {
        console.error("Error loading initial data:", err);
      }
      setLoading(false);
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
        loginUser,
        logout,
        permissions,
        roles,
        users,
        addUser,
        updateUser,
        deleteUser,
        projects,
        addProject,
        updateProject,
        deleteProject,
        tasks,
        setTasks,
        activities,
        setActivities,
        addActivity,
        updateActivity,
        deleteActivity,
        humanResources,
        fetchHumanResources,
        fetchHumanResourcesByActivity,
        fetchPermissions,
        fetchRoles,
        addRole,
        updateRole,
        deleteRole,
        fetchUsers,
        fetchProjects,
        fetchTasks,
        fetchActivities,
        notifications,
        toggleNotifications,
        fetchNotifications,
        theme,
        toggleTheme,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
