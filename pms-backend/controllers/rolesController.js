const RoleModel = require("../models/roleModel");

// ==============================
// GET all roles
// ==============================
const getRoles = async (req, res) => {
  try {
    const roles = await RoleModel.getAllRoles();
    res.status(200).json({ data: roles }); // ✅ return in consistent format
  } catch (err) {
    console.error("getRoles error:", err);
    res.status(500).json({ error: "Failed to fetch roles" });
  }
};

// ==============================
// CREATE a new role
// ==============================
const addRole = async (req, res) => {
  try {
    const { name, permissions } = req.body || {}; // ✅ include permissions

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Role name is required" });
    }

    const role = await RoleModel.createRole(
      name.trim(),
      Array.isArray(permissions) ? permissions : [] // now permissions comes from req.body
    );

    res.status(201).json({ data: role });
  } catch (err) {
    console.error("addRole error:", err);
    res.status(500).json({ error: "Failed to create role" });
  }
};
// ==============================
// UPDATE an existing role
// ==============================
const updateRole = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, permissions } = req.body || {};

    if (!id) return res.status(400).json({ error: "Role ID is required" });
    if (!name || !name.trim()) return res.status(400).json({ error: "Role name is required" });

    const updatedRole = await RoleModel.updateRole(
      id,
      name.trim(),
      Array.isArray(permissions) ? permissions : []
    );

    if (!updatedRole) return res.status(404).json({ error: "Role not found" });

    res.status(200).json({ data: updatedRole });
  } catch (err) {
    console.error("updateRole error:", err);
    res.status(500).json({ error: "Failed to update role" });
  }
};

// ==============================
// DELETE a role
// ==============================
const deleteRole = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).json({ error: "Role ID is required" });

    const deleted = await RoleModel.deleteRole(id);
    if (!deleted) return res.status(404).json({ error: "Role not found" });

    res.status(200).json({ message: "Role deleted successfully" });
  } catch (err) {
    console.error("deleteRole error:", err);
    res.status(500).json({ error: "Failed to delete role" });
  }
};

module.exports = {
  getRoles,
  addRole,
  updateRole,
  deleteRole,
};
