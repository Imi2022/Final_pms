// controllers/projectUserRolesController.js
const {
  getRolesForProject,
  assignRoleToUser,
  removeRoleFromUser,
} = require('../db/projectUserRoles');

const fetchProjectRoles = async (req, res) => {
  const { projectId } = req.params;
  try {
    const roles = await getRolesForProject(projectId);
    res.json({ success: true, data: roles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const addRole = async (req, res) => {
  const { projectId, userId, roleId } = req.body;
  try {
    const role = await assignRoleToUser(projectId, userId, roleId);
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteRole = async (req, res) => {
  const { projectId, userId, roleId } = req.body;
  try {
    await removeRoleFromUser(projectId, userId, roleId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { fetchProjectRoles, addRole, deleteRole };
