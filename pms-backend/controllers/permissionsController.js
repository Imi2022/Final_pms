const PermissionModel = require("../models/permissionModel");

// GET /api/permissions
const getPermissions = async (req, res) => {
    try {
        const permissions = await PermissionModel.getAllPermissions();
        res.json(permissions);
    } catch (err) {
        console.error("Failed to get permissions:", err.message);
        res.status(500).json({ error: "Failed to fetch permissions" });
    }
};

// POST /api/permissions
const addPermission = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: "Permission name is required" });

        const newPermission = await PermissionModel.createPermission(name);
        res.status(201).json(newPermission);
    } catch (err) {
        console.error("Failed to add permission:", err.message);
        res.status(400).json({ error: err.message });
    }
};

// PUT /api/permissions/:id
const updatePermission = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: "Permission name is required" });

        const updatedPermission = await PermissionModel.updatePermission(id, name);
        res.json(updatedPermission);
    } catch (err) {
        console.error("Failed to update permission:", err.message);
        res.status(400).json({ error: err.message });
    }
};

// DELETE /api/permissions/:id
const deletePermission = async (req, res) => {
    try {
        const { id } = req.params;
        await PermissionModel.deletePermission(id);
        res.json({ message: "Permission deleted successfully" });
    } catch (err) {
        console.error("Failed to delete permission:", err.message);
        res.status(400).json({ error: err.message });
    }
};

module.exports = {
    getPermissions,
    addPermission,
    updatePermission,
    deletePermission,
};
