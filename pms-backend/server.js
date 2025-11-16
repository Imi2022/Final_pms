// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// ========================
// ROUTES
// ========================
const devSuperAdmin = require("./middleware/devSuperAdmin");
const authRoutes = require('./routes/authRoutes'); 
const usersRoute = require('./routes/users');
const projectsRoutes = require('./routes/projects');
const tasksRoutes = require('./routes/tasks');
const activitiesRoute = require('./routes/activitiesRoutes');
const humanResourcesRoute = require('./routes/humanResourcesRoutes');
const materialsRoute = require('./routes/materialsRoutes');
const RoleRouter = require('./routes/Role');
const permissionsRouter = require('./routes/permissions');
const notificationRoute = require('./routes/notifications');





// ========================
// EXPRESS APP
// ========================
const app = express();

// ========================
// MIDDLEWARE
// ========================
app.use(cors());
app.use(express.json());

app.use(devSuperAdmin); // must be before routes

// ========================
// ROUTES
// ========================
app.use('/api/auth', authRoutes); // 
app.use('/api/users', usersRoute);
app.use('/api/projects', projectsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/activities', activitiesRoute);
app.use('/api/humanResources', humanResourcesRoute);
app.use('/api/materials', materialsRoute);
app.use('/api/roles', RoleRouter);
app.use('/api/permissions', permissionsRouter);
app.use('/api/notifications', notificationRoute);



// ========================
// DEFAULT ROOT
// ========================
app.get('/', (req, res) => res.send('✅ PostgreSQL User API is running'));

// ========================
// START SERVER
// ========================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));