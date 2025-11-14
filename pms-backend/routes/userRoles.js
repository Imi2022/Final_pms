const express = require('express');
const router = express.Router();
const userRolesController = require('../controllers/userRolesController');

// Get all roles of a user
router.get('/:userId/roles', userRolesController.getUserRoles);

// Assign roles to a user
router.post('/:userId/roles', userRolesController.assignRolesToUser);

// Remove a role from a user
router.delete('/:userId/roles/:roleId', userRolesController.removeRoleFromUser);

module.exports = router;