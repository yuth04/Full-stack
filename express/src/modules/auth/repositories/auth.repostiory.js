"use strict"
const { User, Role } = require("../../../../models");
const roleInclude = {
    model: Role,
    as: "role",
    attributes: ["id", "name", "description", "isActive"],
};
const findUserByEmailWithRole = (email) => User.unscoped().findOne({
    where: { email },
    include: [roleInclude],
});
const findUserByIdWithRole = (id) => User.findByPk(id, { include: [roleInclude] });
const findUserById = (id, options = {}) => User.findByPk(id, options);
const findUserByEmail = (email, options = {}) =>
    User.unscoped().findOne({ where: { email }, ...options });
const createUser = (data, options = {}) => User.create(data, options);
const updatePassword = async (userId, password, options = {}) => {
    const user = await User.findByPk(userId, options);

    if (!user) return null;

    user.password = password;
    await user.save(options);

    return user;
};
module.exports = {
    findUserByEmailWithRole,
    findUserByIdWithRole,
    findUserById,
    findUserByEmail,
    createUser,
    updatePassword,
};