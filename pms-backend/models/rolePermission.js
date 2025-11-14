import pool from "../config/db.js";

export const assignPermissionToRole = async(role_id, permission_id) => {
    await pool.query(
        "INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [role_id, permission_id]
    );
};

export const getPermissionsByRole = async(role_id) => {
    const result = await pool.query(
        `SELECT p.* FROM permissions p
     JOIN role_permissions rp ON p.id = rp.permission_id
     WHERE rp.role_id = $1`, [role_id]
    );
    return result.rows;
};

export const removePermissionFromRole = async(role_id, permission_id) => {
    await pool.query(
        "DELETE FROM role_permissions WHERE role_id = $1 AND permission_id = $2", [role_id, permission_id]
    );
};