const pool = require('../config/db');

// GET permissions assigned to a role
const getRolePermissions = async(req, res) => {
    const { roleId } = req.params;
    try {
        const { rows } = await pool.query(`
            SELECT p.permission_id AS id, p.permission_name AS name
            FROM permissions p
            JOIN role_permissions rp ON p.permission_id = rp.permission_id
            WHERE rp.role_id = $1
        `, [roleId]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// POST assign permissions to a role
const assignPermissionsToRole = async(req, res) => {
    const { roleId } = req.params;
    const { permissionIds } = req.body;

    if (!Array.isArray(permissionIds)) return res.status(400).json({ error: 'permissionIds must be an array' });

    try {
        // Remove old permissions
        await pool.query('DELETE FROM role_permissions WHERE role_id=$1', [roleId]);

        // Assign new permissions
        const promises = permissionIds.map(pid =>
            pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)', [roleId, pid])
        );
        await Promise.all(promises);

        res.json({ message: 'Permissions assigned to role successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// DELETE a permission from a role
const removePermissionFromRole = async(req, res) => {
    const { roleId, permissionId } = req.params;
    try {
        await pool.query('DELETE FROM role_permissions WHERE role_id=$1 AND permission_id=$2', [roleId, permissionId]);
        res.json({ message: 'Permission removed from role successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

module.exports = {
    getRolePermissions,
    assignPermissionsToRole,
    removePermissionFromRole
};