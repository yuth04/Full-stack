"use strict";

const { Op } = require("sequelize");
const { User } = require("../../../../../models");

const {
    PROFILE_ATTRIBUTES,
} = require("../constants/profile.constants");

const findById = async (userId) => {
    return User.findByPk(userId, {
        attributes: [
            ...PROFILE_ATTRIBUTES,
            "avatarPublicId",
        ],
    });
};

const findByEmail = async (email, excludeUserId) => {
    return User.findOne({
        where: {
            email: {
                [Op.iLike]: email,
            },
            id: {
                [Op.ne]: excludeUserId,
            },
        },
        attributes: ["id", "email"],
    });
};

const updateById = async (userId, data) => {
    const user = await User.findByPk(userId);

    if (!user) return null;

    await user.update(data);

    return findById(userId);
};
const findByIdWithPassword = async (userId) => {
    return User.findByPk(userId, {
        attributes: [
            ...PROFILE_ATTRIBUTES,
            "avatarPublicId",
            "password",
        ],
    });
};
module.exports = {
    findById,
    findByEmail,
    updateById,
    findByIdWithPassword,
};