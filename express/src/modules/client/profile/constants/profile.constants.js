"use strict";

const PROFILE_ATTRIBUTES = [
    "id",
    "firstName",
    "lastName",
    "phone",
    "avatar",
    "createdAt",
    "updatedAt",
];

const PROFILE_UPDATE_FIELDS = [
    "firstName",
    "lastName",
    "email",
    "phone",
];

const AVATAR_CONFIG = {
    folder: "vendo/avatars",
    maxSize: 2 * 1024 * 1024,
    allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
    ],
};

module.exports = {
    PROFILE_ATTRIBUTES,
    PROFILE_UPDATE_FIELDS,
    AVATAR_CONFIG,
};