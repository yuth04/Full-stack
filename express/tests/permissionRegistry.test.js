"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
    ROOT_PERMISSION,
    DEVELOPER_ROLE_NAME,
    DEVELOPER_PERMISSION_NAMES,
    ADMIN_BASE_PERMISSIONS,
    PERMISSION_REGISTRY,
    canAssignPermissionSet,
    canAssignRoleToUser,
    groupPermissionsByModule,
    syncPermissionRegistry,
    validateRegistry,
} = require("../src/services/auth/permissionRegistry");

const createMockModels = () => {
    const permissions = new Map([
        [1, { id: 1, name: "product.read", description: "old description" }],
    ]);
    const assignments = new Set(["2:1"]);
    const roles = new Map([
        ["admin", { id: 1, name: "admin" }],
        ["manager", { id: 2, name: "manager" }],
    ]);
    let nextPermissionId = 2;

    return {
        permissions,
        assignments,
        sequelize: {
            transaction: async (callback) =>
                callback({ LOCK: { UPDATE: "UPDATE" } }),
            query: async () => [],
        },
        Permission: {
            bulkCreate: async (records) => {
                for (const record of records) {
                    const existing = [...permissions.values()].find(
                        (permission) => permission.name === record.name,
                    );
                    if (existing) {
                        existing.description = record.description;
                        existing.updatedAt = record.updatedAt;
                    } else {
                        permissions.set(nextPermissionId, {
                            ...record,
                            id: nextPermissionId,
                        });
                        nextPermissionId += 1;
                    }
                }
            },
            findOne: async ({ where }) =>
                [...permissions.values()].find(
                    (permission) => permission.name === where.name,
                ) || null,
            findAll: async (options = {}) =>
                [...permissions.values()]
                    .filter((permission) =>
                        !options.where?.name ||
                        options.where.name.includes(permission.name),
                    )
                    .map(({ id, name }) => ({ id, name })),
        },
        Role: {
            findOne: async ({ where }) =>
                roles.get(where.name) || null,
            findOrCreate: async ({ where, defaults }) => {
                const existing = roles.get(where.name);
                if (existing) return [existing, false];
                const role = { ...defaults, id: roles.size + 1 };
                roles.set(where.name, role);
                return [role, true];
            },
            update: async (values, { where }) => {
                const role = [...roles.values()].find((entry) => entry.id === where.id);
                Object.assign(role, values);
                return [role ? 1 : 0];
            },
        },
        roles,
        RolePermission: {
            findOrCreate: async ({ where }) => {
                const key = `${where.roleId}:${where.permissionId}`;
                const created = !assignments.has(key);
                assignments.add(key);
                return [{ ...where }, created];
            },
            destroy: async ({ where }) => {
                const prefix = `${where.roleId}:`;
                const matching = [...assignments].filter((key) => key.startsWith(prefix));
                for (const key of matching) assignments.delete(key);
                return matching.length;
            },
            bulkCreate: async (records) => {
                for (const record of records) {
                    assignments.add(`${record.roleId}:${record.permissionId}`);
                }
            },
        },
    };
};

const requiredRegistryNames = new Set([
    ...ADMIN_BASE_PERMISSIONS,
    ...DEVELOPER_PERMISSION_NAMES,
    "product.read",
]);
const requiredRegistryEntries = PERMISSION_REGISTRY.filter(({ name }) =>
    requiredRegistryNames.has(name),
);
const makeRegistry = (...entries) => {
    const registry = new Map(
        requiredRegistryEntries.map((permission) => [permission.name, permission]),
    );
    for (const permission of entries) registry.set(permission.name, permission);
    return [...registry.values()];
};

test("sync is repeatable and preserves existing role assignments", async () => {
    const models = createMockModels();
    const registry = makeRegistry(
        { name: "supplier.read", description: "read supplier" },
    );

    await syncPermissionRegistry({ models, registry, environment: "production" });
    await syncPermissionRegistry({ models, registry, environment: "production" });

    assert.equal(
        [...models.permissions.values()].filter((permission) => permission.name === "supplier.read").length,
        1,
    );
    assert.ok(models.assignments.has("2:1"));
    assert.equal(
        [...models.assignments].filter((assignment) => assignment.startsWith("1:")).length,
        registry.length,
    );
    const supplierPermission = [...models.permissions.values()]
        .find((permission) => permission.name === "supplier.read");
    assert.ok(models.assignments.has(`1:${supplierPermission.id}`));
    assert.equal(models.assignments.has(`2:${supplierPermission.id}`), false);
    assert.ok(models.roles.has(DEVELOPER_ROLE_NAME));
});

test("sync registers new entries and updates descriptions without changing grants", async () => {
    const models = createMockModels();
    await syncPermissionRegistry({
        models,
        environment: "production",
        registry: makeRegistry(
            { name: "product.read", description: "read product" },
        ),
    });

    await syncPermissionRegistry({
        models,
        environment: "production",
        registry: makeRegistry(
            { name: "product.read", description: "view product records" },
            { name: "supplier.export", description: "export supplier data" },
        ),
    });

    assert.equal(
        [...models.permissions.values()].find((permission) => permission.name === "product.read").description,
        "view product records",
    );
    const supplierExport = [...models.permissions.values()]
        .find((permission) => permission.name === "supplier.export");
    assert.ok(supplierExport);
    assert.ok(models.assignments.has(`1:${supplierExport.id}`));
    assert.equal(models.assignments.has(`2:${supplierExport.id}`), false);
    assert.ok(models.assignments.has("2:1"));
});

test("sync reconciles Developer to only technical permissions", async () => {
    const models = createMockModels();
    const developerRole = {
        id: 3,
        name: DEVELOPER_ROLE_NAME,
        description: "Full application access in non-production environments",
        isActive: true,
    };
    models.roles.set(DEVELOPER_ROLE_NAME, developerRole);
    models.assignments.add(`${developerRole.id}:1`);
    models.assignments.add(`${developerRole.id}:999`);

    await syncPermissionRegistry({
        models,
        registry: PERMISSION_REGISTRY,
        environment: "production",
    });
    const firstSyncAssignments = [...models.assignments]
        .filter((assignment) => assignment.startsWith(`${developerRole.id}:`));
    await syncPermissionRegistry({
        models,
        registry: PERMISSION_REGISTRY,
        environment: "production",
    });
    const repeatedDeveloperAssignments = [...models.assignments]
        .filter((assignment) => assignment.startsWith(`${developerRole.id}:`));

    const permissionNameById = new Map(
        [...models.permissions.values()].map(({ id, name }) => [id, name]),
    );
    const assignedNames = repeatedDeveloperAssignments
        .map((assignment) => Number(assignment.split(":")[1]))
        .map((permissionId) => permissionNameById.get(permissionId))
        .sort();

    assert.deepEqual(repeatedDeveloperAssignments, firstSyncAssignments);
    assert.deepEqual(assignedNames, [...DEVELOPER_PERMISSION_NAMES].sort());
    assert.equal(developerRole.description, "Technical system maintenance, monitoring and development");
});

test("Developer role is provisioned in production", async () => {
    const models = createMockModels();
    const result = await syncPermissionRegistry({
        models,
        environment: "production",
    });

    assert.ok(models.roles.has(DEVELOPER_ROLE_NAME));
    assert.equal(result.developerRoleProvisioned, true);
});

test("registry rejects duplicate permission names", () => {
    assert.throws(
        () =>
            validateRegistry([
                { name: ROOT_PERMISSION, description: "system capability" },
                { name: ROOT_PERMISSION, description: "duplicate" },
            ]),
        /Duplicate permission/,
    );
});

test("registry includes the Suppliers example and groups by permission resource", () => {
    assert.doesNotThrow(() => validateRegistry(PERMISSION_REGISTRY));
    assert.ok(PERMISSION_REGISTRY.some((permission) => permission.name === "supplier.export"));

    const groups = groupPermissionsByModule([
        { id: 1, name: "supplier.read" },
        { id: 2, name: "supplier.create" },
        { id: 3, name: "product.read" },
    ]);

    assert.deepEqual(groups, [
        {
            module: "supplier",
            permissions: [
                { id: 1, name: "supplier.read" },
                { id: 2, name: "supplier.create" },
            ],
        },
        {
            module: "product",
            permissions: [{ id: 3, name: "product.read" }],
        },
    ]);
});

test("only the system grant capability can assign unheld registered permissions", () => {
    assert.equal(
        canAssignPermissionSet(
            ["role.assign_permissions", ROOT_PERMISSION],
            ["product.read"],
            ["product.read", "supplier.create"],
        ),
        true,
    );
    assert.equal(
        canAssignPermissionSet(
            ["role.assign_permissions"],
            ["product.read"],
            ["product.read", "supplier.create"],
        ),
        false,
    );
    assert.equal(
        canAssignPermissionSet(
            ["role.assign_permissions", ROOT_PERMISSION],
            ["product.read"],
            ["product.read", "role.assign_permissions"],
        ),
        false,
    );
    assert.equal(
        canAssignPermissionSet(
            ["role.assign_permissions"],
            ["product.read", "supplier.create"],
            ["product.read"],
        ),
        true,
    );
});

test("the system grant capability can assign broad roles, but protected roles stay unassignable", () => {
    assert.equal(
        canAssignRoleToUser(
            1,
            2,
            ["user.assign_role", ROOT_PERMISSION],
            ["product.read", "supplier.create"],
        ),
        true,
    );
    assert.equal(
        canAssignRoleToUser(
            1,
            2,
            ["user.assign_role", "product.read"],
            ["product.read", "supplier.create"],
        ),
        false,
    );
    assert.equal(
        canAssignRoleToUser(
            1,
            2,
            ["user.assign_role", ROOT_PERMISSION],
            ["product.read", "role.assign_permissions"],
        ),
        false,
    );
    assert.equal(
        canAssignRoleToUser(
            1,
            1,
            ["user.assign_role", ROOT_PERMISSION],
            ["product.read"],
        ),
        false,
    );
});
