import React, { createContext, useContext, useState, useEffect } from "react";

// --------------------
// Create RBAC Context
// --------------------
const RBACContext = createContext();

export const RBACProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Save currentUser to localStorage whenever it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [currentUser]);

  // --------------------
  // Helper functions
  // --------------------
  const hasRole = (role) => {
    if (!currentUser) return false;
    if (currentUser.isSuperAdmin) return true; // Super Admin bypass
    return currentUser.roles?.includes(role);
  };

  const hasPermission = (permission) => {
    if (!currentUser) return false;
    if (currentUser.isSuperAdmin) return true; // Super Admin bypass
    return currentUser.permissions?.includes(permission) || currentUser.permissions?.includes("*");
  };

  const login = (user) => {
    setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <RBACContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        login,
        logout,
        hasRole,
        hasPermission,
        loading,
      }}
    >
      {children}
    </RBACContext.Provider>
  );
};

// --------------------
// Custom hook
// --------------------
export const useRBAC = () => {
  return useContext(RBACContext);
};
