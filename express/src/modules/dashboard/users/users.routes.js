"use strict";

const express = require("express");
const router = express.Router();

const authorizePermission = require("../../../middleware/authorizePermission");

const userController = require("./controllers/user.controller");
const userRoleController = require("./controllers/userRole.controller");
const authenticate = require("../../../middleware/authMiddleware");
router.use(authenticate);

// Get all users
router.get(
    "/",
    authorizePermission("user.read"),
    userController.getUsers,
);

// Get user by ID
router.get(
    "/:id",
    authorizePermission("user.read"),
    userController.getUserById,
);

// Assign user role
router.put(
    "/:id/role",
    authorizePermission("user.assign_role"),
    userRoleController.assignUserRole,
);

// Update user
router.put(
    "/:id",
    authorizePermission("user.update"),
    userController.updateUser,
);

// Delete user
router.delete(
    "/:id",
    authorizePermission("user.delete"),
    userController.deleteUser,
);

module.exports = router;