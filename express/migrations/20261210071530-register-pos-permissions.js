"use strict";

const { syncPermissionRegistry } = require("../src/services/auth/permissionRegistry");

module.exports = {
  async up() {
    await syncPermissionRegistry();
  },

  async down() {
    // Permission synchronization is additive and preserves role assignments.
  },
};
