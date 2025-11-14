const express = require("express");
const RolesController = require("../controllers/rolesController");

const router = express.Router();

// ========================
// Role Routes
// ========================

// GET all roles
router.get("/", RolesController.getRoles);

// CREATE a new role
router.post("/", RolesController.addRole);

// UPDATE an existing role
router.put("/:id", RolesController.updateRole);

// DELETE a role
router.delete("/:id", RolesController.deleteRole);

module.exports = router;
