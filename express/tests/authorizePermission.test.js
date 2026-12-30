"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const permissionService = require("../src/services/auth/permissionService");

const createResponse = () => ({
    statusCode: 200,
    body: undefined,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test("permission middleware distinguishes unauthenticated and forbidden requests", async () => {
    const originalPermissionLookup = permissionService.getRolePermissions;
    const middlewarePath = require.resolve("../src/middleware/authorizePermission");
    const originalMiddlewareModule = require.cache[middlewarePath];
    permissionService.getRolePermissions = async (roleId) => ({
        role: { isActive: true },
        permissions: roleId === 2 ? ["system.logs.view"] : [],
    });
    delete require.cache[middlewarePath];
    const authorizePermission = require("../src/middleware/authorizePermission");

    try {
        const handler = authorizePermission("system.logs.view");
        const unauthorizedResponse = createResponse();
        await handler({ user: null }, unauthorizedResponse, () => {
            assert.fail("Unauthenticated request must not continue.");
        });
        assert.equal(unauthorizedResponse.statusCode, 401);

        const forbiddenResponse = createResponse();
        await handler(
            { user: { id: 1, roleId: 1, isActive: true, roleIsActive: true } },
            forbiddenResponse,
            () => assert.fail("Request without permission must not continue."),
        );
        assert.equal(forbiddenResponse.statusCode, 403);

        const authorizedRequest = {
            user: { id: 2, roleId: 2, isActive: true, roleIsActive: true },
        };
        const authorizedResponse = createResponse();
        let nextCalled = false;
        await handler(authorizedRequest, authorizedResponse, () => {
            nextCalled = true;
        });
        assert.equal(nextCalled, true);
        assert.deepEqual(authorizedRequest.permissions, ["system.logs.view"]);
    } finally {
        permissionService.getRolePermissions = originalPermissionLookup;
        delete require.cache[middlewarePath];
        if (originalMiddlewareModule) {
            require.cache[middlewarePath] = originalMiddlewareModule;
        }
    }
});
