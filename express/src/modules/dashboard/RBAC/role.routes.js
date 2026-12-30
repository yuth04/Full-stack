"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");
const controller = require("./controller/role.controller");
router.use(authenticate);
/* ---------- Roles CRUD ---------- */
router.get(
    "/",
    authorizePermission("role.read"),
    controller.getRoles,
);
router.get(
    "/:id",
    authorizePermission("role.read"),
    controller.getRoleById,
);
router.post(
    "/",
    authorizePermission("role.create"),
    controller.createRole,
);
router.put(
    "/:id",
    authorizePermission("role.update"),
    controller.updateRole,
);
router.put(
    "/:id/permissions",
    authorizePermission("role.assign_permissions"),
    controller.updateRolePermissions,
);
router.delete(
    "/:id",
    authorizePermission("role.delete"),
    controller.deleteRole,
);

/* ---------- Permissions ---------- */
router.get(
    "/permissions",
    authorizePermission("permission.read"),
    controller.getPermissions,
);
router.get(
    "/permissions/grouped",
    authorizePermission("permission.read"),
    controller.getGroupedPermissions,
);

/* ---------- Assign role to user ---------- */
router.patch(
    "/users/:id/role",
    authorizePermission("user.assign_role"),
    controller.assignStaffRole,
);

module.exports = router;