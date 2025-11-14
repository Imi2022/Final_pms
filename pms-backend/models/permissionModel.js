const pool = require("../config/db");

// Get all permissions
const getAllPermissions = async () => {
    const { rows } = await pool.query(
        "SELECT permission_id, name FROM permissions ORDER BY permission_id ASC"
    );
    return rows;
};

// Create a new permission with duplicate check
const createPermission = async (name) => {
    try {
        const { rows } = await pool.query(
            "INSERT INTO permissions (name) VALUES ($1) RETURNING *",
            [name]
        );
        return rows[0];
    } catch (err) {
        if (err.code === "23505") { // Unique constraint violation
            throw new Error("Permission name already exists");
        }
        throw err;
    }
};

// Update a permission
const updatePermission = async (id, name) => {
    try {
        const { rows } = await pool.query(
            "UPDATE permissions SET name = $1 WHERE permission_id = $2 RETURNING *",
            [name, id]
        );
        if (!rows[0]) throw new Error("Permission not found");
        return rows[0];
    } catch (err) {
        if (err.code === "23505") {
            throw new Error("Permission name already exists");
        }
        throw err;
    }
};

// Delete a permission
const deletePermission = async (id) => {
    const { rowCount } = await pool.query(
        "DELETE FROM permissions WHERE permission_id = $1",
        [id]
    );
    if (!rowCount) throw new Error("Permission not found");
};

module.exports = {
    getAllPermissions,
    createPermission,
    updatePermission,
    deletePermission,
};
