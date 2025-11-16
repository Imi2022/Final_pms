import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";

export default function ProtectedRoute({ children, roles }) {
  const { currentUser } = useContext(DataContext);

  // 1️⃣ Context not loaded yet → prevent undefined errors
  if (currentUser === undefined) return null;

  // 2️⃣ Not logged in
  if (!currentUser) return <Navigate to="/login" replace />;

  // 3️⃣ Missing roles → allow everything
  if (!roles) return children;

  // 4️⃣ Role check
  if (!roles.includes(currentUser.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 5️⃣ Success
  return children;
}
