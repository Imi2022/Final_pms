const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

// ROUTES
const devSuperAdmin = require("./middleware/devSuperAdmin");
const authRoutes = require("./routes/authRoutes");
const usersRoute = require("./routes/users");
const projectsRoutes = require("./routes/projects");
const tasksRoutes = require("./routes/tasks");
const activitiesRoute = require("./routes/activitiesRoutes");
const humanResourcesRoute = require("./routes/humanResourcesRoutes");
const materialsRoute = require("./routes/materialsRoutes");
const RoleRouter = require("./routes/Role");
const permissionsRouter = require("./routes/permissions");
const notificationRoute = require("./routes/notifications");
const documentRoutes = require("./routes/documentRoutes");
const weeklyPlanRoutes = require("./routes/weeklyPlanRoutes");
const financialRoutes = require("./routes/financial"); // <-- NEW
const clientRoutes = require("./routes/clientRoutes");

const app = express();




// MIDDLEWARE
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(devSuperAdmin); // Optional: comment out if it blocks testing

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoute);
app.use("/api/projects", projectsRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/activities", activitiesRoute);
app.use("/api/humanResources", humanResourcesRoute);
app.use("/api/materials", materialsRoute);
app.use("/api/roles", RoleRouter);
app.use("/api/permissions", permissionsRouter);
app.use("/api/notifications", notificationRoute);
app.use("/api/documents", documentRoutes);
app.use("/api/weekly-plans", weeklyPlanRoutes);
app.use("/api/clients", clientRoutes);

// <-- Mount financial routes
app.use("/api/financial", financialRoutes);

// DEFAULT ROOT
app.get("/", (req, res) => res.send("✅ PostgreSQL API is running"));

// START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
