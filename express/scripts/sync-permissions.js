"use strict";

const models = require("../models");
const { syncPermissionRegistry } = require("../src/services/auth/permissionRegistry");

const run = async () => {
    try {
        const { synchronized, developerRoleProvisioned } =
            await syncPermissionRegistry({ models });
        console.info(`Synchronized ${synchronized} registered permissions.`);
        if (developerRoleProvisioned) {
            console.info("The Developer role is available in this non-production environment.");
        }
    } catch (error) {
        console.error("Permission synchronization failed:", error);
        process.exitCode = 1;
    }

    try {
        await models.sequelize.close();
    } catch (error) {
        console.error("Failed to close the database connection:", error);
        process.exitCode = 1;
    }
};

void run();
