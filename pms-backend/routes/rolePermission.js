import express from "express";
import * as RolePermissionController from "../controllers/rolePermissionController.js";

const router = express.Router();

router.post("/", RolePermissionController.assignPermission);
router.get("/:role_id", RolePermissionController.getRolePermissions);
router.delete("/", RolePermissionController.removePermission);

export default router;