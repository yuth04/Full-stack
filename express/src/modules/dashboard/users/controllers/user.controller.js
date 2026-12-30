"use strict";

const userService = require("../services/user.service");

const {
    parseUserFilters,
    validateUserUpdate,
    parseId,
    ValidationError,
} = require("../validators/user.validation");

const sendError = (res, error) => {
    if (error instanceof ValidationError) {
        return res.status(400).json({
            success: false,
            message: error.message,
            errors: error.field
                ? [{ field: error.field, message: error.message }]
                : [],
        });
    }

    const statusCode = error.statusCode || 500;

    if (statusCode === 500) {
        console.error("User controller error:", error);
    }

    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "An unexpected error occurred."
            : error.message,
    });
};

const sendSuccess = (res, message, data) =>
    res.status(200).json({
        success: true,
        message,
        data,
    });

// GET /users
const getUsers = async (req, res) => {
    try {
        const filters = parseUserFilters(req.query);

        const result = await userService.getUsers(filters);

        return sendSuccess(
            res,
            "Users retrieved successfully.",
            result,
        );
    } catch (error) {
        return sendError(res, error);
    }
};

// GET /users/:id
const getUserById = async (req, res) => {
    try {
        const id = parseId(req.params.id);

        const user = await userService.getUserById(id);

        return sendSuccess(
            res,
            "User retrieved successfully.",
            user,
        );
    } catch (error) {
        return sendError(res, error);
    }
};

// PUT /users/:id
const updateUser = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        const data = validateUserUpdate(req.body);

        const user = await userService.updateUser(
            id,
            data,
            req.user.id,
        );

        return sendSuccess(
            res,
            "User updated successfully.",
            user,
        );
    } catch (error) {
        return sendError(res, error);
    }
};

// DELETE /users/:id
const deleteUser = async (req, res) => {
    try {
        const id = parseId(req.params.id);

        await userService.deleteUser(id, req.user.id);

        return sendSuccess(
            res,
            "User deactivated successfully.",
            null,
        );
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = {
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
};