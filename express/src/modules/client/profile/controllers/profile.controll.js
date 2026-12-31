"use strict";

const profileService = require("../services/profile.service");
const avatarService = require("../services/avatar.service");
const { redis } = require("../../../../../config/redis");

const handleError = (res, error, context) => {
    console.error(`[PROFILE] ${context}:`, error);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : "Internal server error.",
    });
};

const getProfile = async (req, res) => {
    try {
        const user = await profileService.getProfile(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully.",
            data: user,
        });
    } catch (error) {
        return handleError(res, error, "Get profile");
    }
};

const updateProfile = async (req, res) => {
    try {
        const user = await profileService.updateProfile(
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: user,
        });
    } catch (error) {
        return handleError(res, error, "Update profile");
    }
};

const updateAvatar = async (req, res) => {
    try {
        const { findById } = require("../repositories/profile.repository");
        const user = await findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        const updatedUser = await avatarService.uploadAvatar(
            user,
            req.file
        );

        return res.status(200).json({
            success: true,
            message: "Avatar updated successfully.",
            data: profileService.toProfileResponse(updatedUser),
        });
    } catch (error) {
        return handleError(res, error, "Update avatar");
    }
};
const deleteAvatar = async (req, res) => {
    try {
        const { findById } = require("../repositories/profile.repository");
        const user = await findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        const updatedUser = await avatarService.removeAvatar(user);

        return res.status(200).json({
            success: true,
            message: "Avatar removed successfully.",
            data: profileService.toProfileResponse(updatedUser),
        });
    } catch (error) {
        return handleError(res, error, "Remove avatar");
    }
};
const changePassword = async (req, res) => {
    try {
        const result = await profileService.changePassword(
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        return handleError(res, error, "Change password");
    }
};

module.exports = {
    getProfile,
    updateProfile,
    updateAvatar,
    deleteAvatar,
    changePassword,
};