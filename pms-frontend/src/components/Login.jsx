// src/components/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRBAC } from "../context/RBACContext";

function Login() {
  const navigate = useNavigate();
  const { setCurrentUser } = useRBAC(); // <-- use RBAC context

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Simple validation
    if (!formData.email || !formData.password) {
      setError("Email and password are required.");
      return;
    }

    // Simulate login (replace with backend auth later)
    // ✅ Super Admin shortcut
    if (formData.email === "superadmin@example.com" && formData.password === "1234") {
      setCurrentUser({
        id: 1,
        name: "Super Admin",
        roles: ["Admin"],
        permissions: ["*"], // full access
        isSuperAdmin: true,
      });
      navigate("/"); // redirect to dashboard
      return;
    }

    // Regular admin/user
    if (formData.email === "admin@example.com" && formData.password === "1234") {
      setCurrentUser({
        id: 2,
        name: "Admin User",
        roles: ["Admin"],
        permissions: ["add_project", "view_projects"], // example
      });
      navigate("/");
      return;
    }

    if (formData.email === "user@example.com" && formData.password === "1234") {
      setCurrentUser({
        id: 3,
        name: "Normal User",
        roles: ["User"],
        permissions: ["view_projects"], // limited
      });
      navigate("/");
      return;
    }

    setError("Invalid email or password.");
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={{ marginBottom: "20px" }}>Login</h2>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            style={styles.input}
          />
          <button type="submit" style={styles.button}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f0f2f5",
  },
  card: {
    width: "350px",
    padding: "30px",
    borderRadius: "10px",
    backgroundColor: "#fff",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    textAlign: "left",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  button: {
    padding: "10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#007bff",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  error: {
    color: "red",
    marginBottom: "10px",
  },
};

export default Login;
