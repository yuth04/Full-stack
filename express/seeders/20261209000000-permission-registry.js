"use strict";

const { syncPermissionRegistry } = require("../src/services/permissionRegistery");

module.exports = {
    async up() {
        await syncPermissionRegistry();
    },

    async down() {
        // Registry synchronization is additive; permissions and assignments are retained.
    },
};
