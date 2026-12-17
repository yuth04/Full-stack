"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const {
    getRoles,
    getRoleById,
    createRole,
    updateRole,
    updateRolePermissions,
    deleteRole,
} = require("../../controllers/dashboard/roleController");

const router = express.Router();

router.get("/", authorizePermission("role.read", "user.assign_role"), getRoles);
router.get("/:id", authorizePermission("role.read"), getRoleById);
router.post("/", authorizePermission("role.create"), createRole);
router.put("/:id/permissions", authorizePermission("role.assign_permissions"), updateRolePermissions);
router.put("/:id", authorizePermission("role.update"), updateRole);
router.delete("/:id", authorizePermission("role.delete"), deleteRole);

module.exports = router;
