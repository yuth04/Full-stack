"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");
const {
    getPermissions,
    getGroupedPermissions,
} = require("./controller/permission.controller");

router.use(authenticate);

router.get(
    "/grouped",
    authorizePermission("role.read", "role.assign_permissions"),
    getGroupedPermissions,
);
router.get(
    "/",
    authorizePermission("role.read", "role.assign_permissions"),
    getPermissions,
);

module.exports = router;