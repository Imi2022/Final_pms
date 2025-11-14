const express = require("express");
const PermissionsController = require("../controllers/permissionsController");

const router = express.Router();

// Define routes
router.get("/", PermissionsController.getPermissions);
router.post("/", PermissionsController.addPermission);
router.put("/:id", PermissionsController.updatePermission);
router.delete("/:id", PermissionsController.deletePermission);

// ✅ IMPORTANT: export the router
module.exports = router;