// routes/projectUserRoles.js
const express = require('express');
const router = express.Router();
const { fetchProjectRoles, addRole, deleteRole } = require('../controllers/projectUserRolesController');

router.get('/:projectId', fetchProjectRoles);
router.post('/assign', addRole);
router.delete('/remove', deleteRole);

module.exports = router;
