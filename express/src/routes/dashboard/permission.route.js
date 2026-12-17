"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const {
    getPermissions,
    getGroupedPermissions,
} = require("../../controllers/dashboard/permissionController");

const router = express.Router();

router.get(
    "/grouped",
    authorizePermission("role.read", "role.assign_permissions"),
    getGroupedPermissions,
);
router.get("/", authorizePermission("role.read", "role.assign_permissions"), getPermissions);

module.exports = router;
