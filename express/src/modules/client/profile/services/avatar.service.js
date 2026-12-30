"use strict";

const {
    uploadImage,
    deleteImage,
} = require("../../../../services/upload/upload.service");

const profileRepository = require("../repositories/profile.repository");

const uploadAvatar = async (user, file) => {
    if (!file) {
        throw new Error("Please select an avatar image.");
    }

    const uploaded = await uploadImage(file, "vendo/avatars");

    try {
        const updatedUser = await profileRepository.updateById(
            user.id,
            {
                avatar: uploaded.secure_url,
                avatarPublicId: uploaded.public_id,
            }
        );

        if (!updatedUser) {
            throw new Error("User not found.");
        }

        // Delete previous image after successful database update.
        if (user.avatarPublicId) {
            try {
                await deleteImage(user.avatarPublicId);
            } catch (error) {
                console.error(
                    "[CLOUDINARY] Previous avatar deletion failed:",
                    error.message
                );
            }
        }

        return updatedUser;
    } catch (error) {
        // Clean up newly uploaded image if database update fails.
        try {
            await deleteImage(uploaded.public_id);
        } catch (deleteError) {
            console.error(
                "[CLOUDINARY] New avatar cleanup failed:",
                deleteError.message
            );
        }

        throw error;
    }
};

const removeAvatar = async (user) => {
    if (!user.avatar && !user.avatarPublicId) {
        throw new Error("You do not have an avatar.");
    }

    const updatedUser = await profileRepository.updateById(
        user.id,
        {
            avatar: null,
            avatarPublicId: null,
        }
    );

    if (!updatedUser) {
        throw new Error("User not found.");
    }

    if (user.avatarPublicId) {
        try {
            await deleteImage(user.avatarPublicId);
        } catch (error) {
            console.error(
                "[CLOUDINARY] Avatar deletion failed:",
                error.message
            );
        }
    }

    return updatedUser;
};

module.exports = {
    uploadAvatar,
    removeAvatar,
};