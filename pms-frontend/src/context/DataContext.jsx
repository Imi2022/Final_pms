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
    DOCUMENTS: `${BASE_URL}/api/documents`,
    WEEKLY_PLANS: `${BASE_URL}/api/weekly-plans`,
    financial_dashboard: `${BASE_URL}/api/financial-dashboard`, 
    CLIENTS: `${BASE_URL}/api/clients`,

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
  
const [weeklyPlans, setWeeklyPlans] = useState([]);
const [selectedWeek, setSelectedWeek] = useState("current");
  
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
const [clients, setClients] = useState([]);

  // ========================
// STATES
// ========================
const [documents, setDocuments] = useState(() => {
  const stored = localStorage.getItem("documents");
  try {
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
});


  // THEME
  const [theme, setTheme] = useState(() => localStorage.getItem("dashboardTheme") || "light");
  const [darkMode, setDarkMode] = useState(() => theme === "dark");

  // NOTIFICATIONS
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
  // THEME HANDLING
  // ========================
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
    setDarkMode((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem("dashboardTheme", theme);
    document.body.style.backgroundColor = theme === "light" ? "#f0f2f5" : "#1a1a1a";
    document.body.style.color = theme === "light" ? "#000" : "#fff";
  }, [theme]);

  // ========================
  // NOTIFICATIONS
  // ========================
  const toggleNotifications = () => setNotifications([]);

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
        if (!token) logout();
        else config.headers.Authorization = `Bearer ${token}`;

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

  // TASKS
  const fetchTasks = async () => {
    try {
      const res = await axios.get(API.TASKS);
      setTasks(Array.isArray(res.data) ? res.data : []);
      return res.data || [];
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setTasks([]);
      return [];
    }
  };

const fetchWeeklyPlans = async (week = selectedWeek) => {
  try {
    const url = week && week !== "current" ? `${API.WEEKLY_PLANS}?week=${week}` : API.WEEKLY_PLANS;
    const res = await axios.get(url);

    const data = Array.isArray(res.data) ? res.data : [];
    setWeeklyPlans(data);
    return data;
  } catch (err) {
    console.error(
      "Failed to fetch weekly plans:",
      err.response?.data?.message || err.message
    );
    setWeeklyPlans([]);
    return [];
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
  // Fetch all documents
const fetchDocuments = async (project_id = null) => {
  try {
    const url = project_id
      ? `${BASE_URL}/api/documents?project_id=${project_id}`
      : `${BASE_URL}/api/documents`;
    const res = await axios.get(url);
    const data = Array.isArray(res.data) ? res.data : [];
    return data;
  } catch (err) {
    console.error("Failed to fetch documents:", err);
    return [];
  }
};

// ========================
// FETCH CLIENTS
// ========================
const fetchClients = async () => {
  try {
    const res = await axios.get(API.CLIENTS);
    setClients(res.data.data || []);
  } catch {
    setClients([]);
  }
};



  // ========================
  // CRUD OPERATIONS
  // ========================
  const addRole = async (payload) => {
    if (!payload?.name || !payload?.permissions)
      return { success: false, error: "Role name and permissions are required." };

    try {
      const res = await axios.post(API.ROLES, payload);
      await fetchRoles();
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Failed to add role." };
    }
  };

  const updateRole = async (roleId, payload) => {
    if (!roleId || !payload?.name || !payload?.permissions)
      return { success: false, error: "Role ID, name, and permissions are required." };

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

// ========================
// CLIENT CRUD
// ========================
const addClient = async (payload) => {
  try {
    const res = await axios.post(API.CLIENTS, payload);
    await fetchClients();
    return { success: true, data: res.data.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to add client." };
  }
};


const updateClient = async (id, payload) => {
  try {
    const res = await axios.put(`${API.CLIENTS}/${id}`, payload);
    await fetchClients();
    return { success: true, data: res.data.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to update client." };
  }
};


const deleteClient = async (id) => {
  try {
    const res = await axios.delete(`${API.CLIENTS}/${id}`);
    await fetchClients();
    return { success: true, message: res.data.message };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to delete client." };
  }
};




  const addProject = async (projectData) => {
    if (!projectData?.title || !projectData?.manager)
      return { success: false, error: "Title and manager are required." };

    try {
      const payload = {
        ...projectData,
        manager: Number(projectData.manager),
        created_by: currentUser?.id || null,
        status: projectData.status || "pending",
      };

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
      const payload = {
        ...projectData,
        manager: projectData.manager ? Number(projectData.manager) : undefined,
      };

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
      const payload = {
        ...activityData,
        project_id: Number(activityData.project_id),
        weight: Number(activityData.weight || 1),
        status: activityData.status || "pending",
        created_by: currentUser?.id || null,
      };

      const res = await axios.post(API.ACTIVITIES, payload);
      const latest = await fetchActivities();
      await fetchProjects(latest);
      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to add activity." };
    }
  };

  const updateActivity = async (id, activityData) => {
    if (!id || !activityData?.activity_name || !activityData?.project_id)
      return { success: false, error: "ID, activity_name, and project_id required." };

    try {
      const payload = {
        ...activityData,
        project_id: Number(activityData.project_id),
        weight: Number(activityData.weight || 1),
        status: activityData.status || "pending",
      };

      const res = await axios.put(`${API.ACTIVITIES}/${id}`, payload);
      const latest = await fetchActivities();
      await fetchProjects(latest);

      return { success: true, data: res.data.data || res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to update activity." };
    }
  };

  const deleteActivity = async (id) => {
    if (!id) return { success: false, error: "ID required." };

    try {
      await axios.delete(`${API.ACTIVITIES}/${id}`);
      const latest = await fetchActivities();
      await fetchProjects(latest);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Failed to delete activity." };
    }
  };

 // Add weekly plan
 const addWeeklyPlan = async (plan) => {
  try {
    const res = await axios.post(API.WEEKLY_PLANS, plan);
    await fetchWeeklyPlans(selectedWeek);
    return { success: true, data: res.data };
  } catch (err) {
    console.error("Failed to add weekly plan:", err.response?.data?.message || err.message);
    return { success: false, error: err.response?.data?.message || "Failed to add weekly plan." };
  }
};


const updateWeeklyPlan = async (id, plan) => {
  if (!id) return { success: false, error: "ID required." };
  try {
    await axios.put(`${API.WEEKLY_PLANS}/${id}`, plan);
    await fetchWeeklyPlans();
    return { success: true };
  } catch (err) {
    console.error("Failed to update weekly plan:", err.response?.data?.message || err.message);
    return { success: false, error: err.response?.data?.message || "Failed to update weekly plan." };
  }
};

const deleteWeeklyPlan = async (id) => {
  if (!id) return { success: false, error: "ID required." };
  try {
    await axios.delete(`${API.WEEKLY_PLANS}/${id}`);
    await fetchWeeklyPlans();
    return { success: true };
  } catch (err) {
    console.error("Failed to delete weekly plan:", err.response?.data?.message || err.message);
    return { success: false, error: err.response?.data?.message || "Failed to delete weekly plan." };
  }
};

// Optional: change week filter
const changeWeek = async (week) => {
  setSelectedWeek(week);
  await fetchWeeklyPlans(week);
};

// Add a document

const addDocument = async (formData) => {
  try {
    const res = await axios.post(`${BASE_URL}/api/documents/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    await fetchDocuments();
    return { success: true, data: res.data.data || res.data };
  } catch (err) {
    console.error("Failed to add document:", err);
    return { success: false, error: err.response?.data?.message || "Failed to add document." };
  }
};

// Update a document (with optional new file)
const updateDocument = async (id, formData) => {
  if (!id) return { success: false, error: "Document ID required." };
  try {
    const res = await axios.put(`${BASE_URL}/api/documents/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    await fetchDocuments();
    return { success: true, data: res.data.data || res.data };
  } catch (err) {
    console.error("Failed to update document:", err);
    return { success: false, error: err.response?.data?.message || "Failed to update document." };
  }
};

// Add a comment to a document
const addDocumentComment = async (id, comment) => {
  if (!id) return { success: false, error: "Document ID required." };
  try {
    const res = await axios.post(`${BASE_URL}/api/documents/${id}/comment`, { comment });
    return { success: true, data: res.data.data || res.data };
  } catch (err) {
    console.error("Failed to add comment:", err);
    return { success: false, error: err.response?.data?.message || "Failed to add comment." };
  }
};

// Approve a document
const approveDocument = async (id) => {
  if (!id) return { success: false, error: "Document ID required." };
  try {
    const res = await axios.post(`${BASE_URL}/api/documents/${id}/approval`);
    await fetchDocuments();
    return { success: true, data: res.data.data || res.data };
  } catch (err) {
    console.error("Failed to approve document:", err);
    return { success: false, error: err.response?.data?.message || "Failed to approve document." };
  }
};

// Delete a document
const deleteDocument = async (id) => {
  if (!id) return { success: false, error: "Document ID required." };
  try {
    await axios.delete(`${BASE_URL}/api/documents/${id}`);
    return { success: true };
  } catch (err) {
    console.error("Failed to delete document:", err);
    return { success: false, error: err.response?.data?.message || "Failed to delete document." };
  }
};
  // ========================
  // TASK CRUD
  // ========================
   const addTask = async (payload) => {
    try {
      const sanitized = {
        title: payload.title,
        status: payload.status || "pending",
        project_id: payload.project_id ? Number(payload.project_id) : null,
        activity_id: payload.activity_id ? Number(payload.activity_id) : null,
        weight: payload.weight ? Number(payload.weight) : 0,
        priority: payload.priority || null,
      };

      const res = await axios.post(`${BASE_URL}/api/tasks`, sanitized);

      await fetchTasks();  // reload the task list

      return { success: true, data: res.data };
    } catch (err) {
      console.error("Failed to add task:", err);
      return { success: false, error: err.response?.data?.message || "Failed to add task." };
    }
  };

  const updateTask = async (id, payload) => {
    if (!id) return { success: false, error: "Task ID required." };

    try {
      const res = await axios.put(`${BASE_URL}/api/tasks/${id}`, payload);
      await fetchTasks();
      return { success: true, data: res.data };
    } catch (err) {
      console.error("Failed to update task:", err);
      return { success: false, error: err.response?.data?.message || "Failed to update task." };
    }
  };

  const deleteTask = async (id) => {
    if (!id) return { success: false, error: "Task ID required." };

    try {
      await axios.delete(`${BASE_URL}/api/tasks/${id}`);
      await fetchTasks();
      return { success: true };
    } catch (err) {
      console.error("Failed to delete task:", err);
      return { success: false, error: err.response?.data?.message || "Failed to delete task." };
    }
  };


  const assignUsersToTask = async (task_id, user_ids = []) => {
    try {
      const res = await axios.post(`${BASE_URL}/api/tasks/${task_id}/assign`, { user_ids });
      await fetchTasks();
      return res.data;
    } catch (err) {
      console.error("Assign users failed:", err);
      throw err;
    }
  };

  const getTaskAssignments = async (task_id) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/tasks/${task_id}/assignments`);
      return Array.isArray(res.data) ? res.data : [];
    } catch (err) {
      console.error("Failed to get assignments:", err);
      return [];
    }
  };

  // ========================
  // INITIAL DATA LOAD
  // ========================
  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        const acts = await fetchActivities();
        await fetchProjects(acts);
        await Promise.all([
          fetchPermissions(),
          fetchRoles(),
          fetchUsers(),
          fetchTasks(),
          fetchNotifications(),
           fetchWeeklyPlans(selectedWeek), //
           
        ]);
        await fetchClients();

      } catch (err) {
        console.error("Init load failed:", err);
      }
      setLoading(false);
    };

    loadInitial();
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
        addTask,
        updateTask,
        deleteTask,
        assignUsersToTask,
        getTaskAssignments,

          weeklyPlans,
    fetchWeeklyPlans,
    addWeeklyPlan,
    updateWeeklyPlan,
    deleteWeeklyPlan, 

        activities,
        addActivity,
        updateActivity,
        deleteActivity,
        fetchActivities,
        setActivities,

    documents,
    fetchDocuments,
    addDocument,
    approveDocument,
    updateDocument,
    deleteDocument,


    clients,
fetchClients,
addClient,
updateClient,
deleteClient,


        humanResources,
        fetchHumanResources,
        fetchHumanResourcesByActivity,

        fetchProjects,
        fetchPermissions,
        fetchRoles,
        fetchUsers,
        fetchTasks,
setProjects,
        notifications,
        toggleNotifications,
        fetchNotifications,

        theme,
        darkMode,
        toggleTheme,

        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
