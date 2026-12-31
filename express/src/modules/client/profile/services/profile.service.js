"use strict";

const profileRepository = require("../repositories/profile.repository");

const {
    validateProfileUpdate,
    validatePasswordChange,
} = require("../validators/profile.valldation");

class ProfileServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "ProfileServiceError";
        this.statusCode = statusCode;
    }
}

const toProfileResponse = (user) => {
    if (!user) return null;

    const data = user.toJSON
        ? user.toJSON()
        : { ...user };

    delete data.avatarPublicId;
    delete data.password;

    return data;
};

const getProfile = async (userId) => {
    const user = await profileRepository.findById(userId);

    if (!user) {
        throw new ProfileServiceError(404, "User not found.");
    }

    return toProfileResponse(user);
};

const updateProfile = async (userId, body) => {
    const validationError = validateProfileUpdate(body);

    if (validationError) {
        throw new ProfileServiceError(400, validationError);
    }

    const user = await profileRepository.findById(userId);

    if (!user) {
        throw new ProfileServiceError(404, "User not found.");
    }

    const updateData = {};

    if (body.firstName !== undefined) {
        updateData.firstName = body.firstName.trim();
    }

    if (body.lastName !== undefined) {
        updateData.lastName = body.lastName.trim();
    }

    if (body.phone !== undefined) {
        updateData.phone =
            body.phone === null || body.phone.trim() === ""
                ? null
                : body.phone.trim();
    }

    try {
        const updatedUser = await profileRepository.updateById(
            userId,
            updateData
        );

        return toProfileResponse(updatedUser);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            throw new ProfileServiceError(
                409,
                "This email or phone number is already in use."
            );
        }

        throw error;
    }
};
//Change passowrd
const changePassword = async (userId, body) => {
    const validationError = validatePasswordChange(body);
    if (validationError) {
        throw new ProfileServiceError(400, validationError);
    }
    const user = await profileRepository.findByIdWithPassword(userId);
    if (!user) {
        throw new ProfileServiceError(404, "User not found.");
    }
    const isMatch = await user.checkPassword(body.currentPassword);
    if (!isMatch) {
        throw new ProfileServiceError(400, "Current password is incorrect.");
    }
    user.password = body.newPassword;
    await user.save();

    return { message: "Password updated successfully." };
}
module.exports = {
    getProfile,
    updateProfile,
    toProfileResponse,
    changePassword,
    ProfileServiceError,
};