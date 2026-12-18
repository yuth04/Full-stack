
"use strict";

const models = require("../models");
const {
    syncPermissionRegistry,
} = require("../src/services/auth/permissionRegistry");

async function run() {
    try {
        await models.sequelize.authenticate();
        console.log("Database connected.");

        // Ensure the required roles exist before synchronization.
        await models.Role.findOrCreate({
            where: { name: "admin" },
            defaults: {
                name: "admin",
                description: "Business administration",
                isActive: true,
            },
        });

        await models.Role.findOrCreate({
            where: { name: "super-admin" },
            defaults: {
                name: "super-admin",
                description: "Full system access",
                isActive: true,
            },
        });

        console.log("Required roles verified.");

        const result = await syncPermissionRegistry({
            models,
        });

        console.log("Permission synchronization completed:");
        console.log(result);
    } catch (error) {
        console.error("Permission synchronization failed:");
        console.error(error);
        process.exitCode = 1;
    } finally {
        await models.sequelize.close();
    }
}

run();
