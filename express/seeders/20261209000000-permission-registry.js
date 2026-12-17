"use strict";

const { syncPermissionRegistry } = require("../src/services/auth/permissionRegistry");

module.exports = {
    async up() {
        await syncPermissionRegistry();
    },

    async down() {
        // Registry synchronization is additive; permissions and assignments are retained.
    },
};
