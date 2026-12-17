"use strict";

const ROOT_PERMISSION = "role.assign_unheld_permissions";
const ROLE_MANAGEMENT_PERMISSION = "role.assign_permissions";
const DEVELOPER_ROLE_NAME = "developer";
const SUPER_ADMIN_ROLE_NAME = "super-admin";
const NON_DELEGABLE_PERMISSIONS = new Set([
    ROOT_PERMISSION,
    ROLE_MANAGEMENT_PERMISSION,
]);
const DEVELOPER_PERMISSION_NAMES = [
    "dashboard.view",
    "dashboard.view_system",
    "system.health.view",
    "system.logs.view",
    "system.logs.search",
    "system.api.monitor",
    "system.api.errors.view",
    "system.database.monitor",
    "system.database.health.view",
    "system.cache.view",
    "system.cache.clear",
    "system.config.view",
    "system.integrations.view",
];
const ADMIN_BASE_PERMISSIONS = [
    "dashboard.read",
    "user.assign_role",
    ...NON_DELEGABLE_PERMISSIONS,
];

const CRUD_RESOURCES = [
    "product",
    "category",
    "brand",
    "inventory",
    "customer",
    "user",
    "role",
];
const CRUD_ACTIONS = ["read", "create", "update", "delete"];

const PERMISSION_REGISTRY = [
    ...CRUD_RESOURCES.flatMap((resource) =>
        CRUD_ACTIONS.map((action) => ({
            name: `${resource}.${action}`,
            description: `${action} ${resource.replace(/_/g, " ")}`,
        })),
    ),
    { name: "dashboard.read", description: "read dashboard" },
    ...["read", "create", "update", "delete"].flatMap((action) => [
        {
            name: `product_variant.${action}`,
            description: `${action} product variant`,
        },
        {
            name: `laptop_specification.${action}`,
            description: `${action} laptop specification`,
        },
    ]),
    { name: "pos.use", description: "use the point of sale" },
    { name: "order.read", description: "read orders and order details" },
    { name: "order.create", description: "create and check out POS orders" },
    { name: "order.update", description: "update order status" },
    { name: "order.discount.apply", description: "apply discounts to POS orders" },
    { name: "payment.read", description: "read order payment history" },
    { name: "payment.create", description: "record order payments" },
    { name: "payment.confirm", description: "confirm pending order payments" },
    { name: "user.assign_role", description: "assign user role" },
    { name: ROLE_MANAGEMENT_PERMISSION, description: "assign role permissions" },
    {
        name: ROOT_PERMISSION,
        description: "assign any registered permission to a role",
    },
    ...["read", "create", "update", "delete", "export"].map((action) => ({
        name: `supplier.${action}`,
        description: `${action} supplier`,
    })),
    { name: "dashboard.view", description: "view the Developer dashboard" },
    { name: "dashboard.view_system", description: "view system overview data" },
    { name: "system.health.view", description: "view application health" },
    { name: "system.logs.view", description: "view sanitized request logs" },
    { name: "system.logs.search", description: "search sanitized request logs" },
    { name: "system.api.monitor", description: "view API request metrics" },
    { name: "system.api.errors.view", description: "view failed API requests" },
    { name: "system.database.monitor", description: "view database status" },
    { name: "system.database.health.view", description: "check database health" },
    { name: "system.cache.view", description: "view cache status" },
    { name: "system.cache.clear", description: "clear approved application caches" },
    { name: "system.config.view", description: "view non-sensitive application configuration" },
    { name: "system.integrations.view", description: "view integration status" },
];

const validateRegistry = (registry) => {
    if (!Array.isArray(registry)) {
        throw new TypeError("Permission registry must be an array.");
    }

    const names = new Set();
    for (const permission of registry) {
        if (
            !permission ||
            typeof permission.name !== "string" ||
            !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(permission.name) ||
            typeof permission.description !== "string" ||
            permission.description.length > 255
        ) {
            throw new TypeError("Permission entries require a valid resource.action name and a description of at most 255 characters.");
        }
        if (names.has(permission.name)) {
            throw new TypeError(`Duplicate permission in registry: ${permission.name}`);
        }
        names.add(permission.name);
    }
    for (const requiredPermission of [
        ...ADMIN_BASE_PERMISSIONS,
        ...DEVELOPER_PERMISSION_NAMES,
    ]) {
        if (!names.has(requiredPermission)) {
            throw new TypeError(`Permission registry must include ${requiredPermission}.`);
        }
    }
};

const groupPermissionsByModule = (permissions) => {
    const grouped = new Map();
    for (const permission of permissions) {
        const module = permission.name.split(".")[0] || "other";
        grouped.set(module, [...(grouped.get(module) || []), permission]);
    }
    return [...grouped.entries()].map(([module, entries]) => ({
        module,
        permissions: entries,
    }));
};

const canAssignPermissionSet = (
    actorPermissions,
    currentPermissionNames,
    requestedPermissionNames,
) => {
    const actor = new Set(actorPermissions);
    const current = new Set(currentPermissionNames);
    if (requestedPermissionNames.some((name) =>
        NON_DELEGABLE_PERMISSIONS.has(name) && !current.has(name))) {
        return false;
    }

    const newlyGranted = requestedPermissionNames.filter((name) => !current.has(name));
    return actor.has(ROOT_PERMISSION) ||
        newlyGranted.every((name) => actor.has(name));
};

const canAssignRoleToUser = (
    actorUserId,
    targetUserId,
    actorPermissions,
    targetPermissions,
) => {
    if (actorUserId === targetUserId) return false;

    const actor = new Set(actorPermissions);
    if (
        !actor.has("user.assign_role") ||
        targetPermissions.some((name) => NON_DELEGABLE_PERMISSIONS.has(name))
    ) {
        return false;
    }

    return actor.has(ROOT_PERMISSION) ||
        targetPermissions.every((name) => actor.has(name));
};

const syncPermissionRegistry = async ({
    models,
    registry = PERMISSION_REGISTRY,
} = {}) => {
    validateRegistry(registry);
    const modelSet = models || require("../../../models");
    const { Permission, Role, RolePermission, sequelize } = modelSet;
    const now = new Date();

    await sequelize.transaction(async (transaction) => {
        await Permission.bulkCreate(
            registry.map(({ name, description }) => ({
                name,
                description,
                createdAt: now,
                updatedAt: now,
            })),
            {
                updateOnDuplicate: ["description", "updatedAt"],
                transaction,
            },
        );

        const adminRole = await Role.findOne({
            where: { name: "admin" },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!adminRole) {
            throw new Error("Cannot synchronize permissions: the protected admin role is missing.");
        }

        const adminPermissions = await Permission.findAll({
            attributes: ["id"],
            transaction,
        });
        for (const permission of adminPermissions) {
            await RolePermission.findOrCreate({
                where: {
                    roleId: adminRole.id,
                    permissionId: permission.id,
                },
                defaults: {
                    roleId: adminRole.id,
                    permissionId: permission.id,
                    createdAt: now,
                    updatedAt: now,
                },
                transaction,
            });
        }

        const [superAdminRole] = await Role.findOrCreate({
            where: { name: SUPER_ADMIN_ROLE_NAME },
            defaults: {
                name: SUPER_ADMIN_ROLE_NAME,
                description: "Full system access",
                isActive: true,
            },
            transaction,
        });

        await Role.update(
            {
                description: "Full system access",
                isActive: true,
            },
            {
                where: { id: superAdminRole.id },
                transaction,
            },
        );

        const allPermissions = await Permission.findAll({
            attributes: ["id"],
            transaction,
        });
        await RolePermission.destroy({
            where: { roleId: superAdminRole.id },
            transaction,
        });
        await RolePermission.bulkCreate(
            allPermissions.map((permission) => ({
                roleId: superAdminRole.id,
                permissionId: permission.id,
                createdAt: now,
                updatedAt: now,
            })),
            { transaction },
        );

        await sequelize.query(
            `SELECT setval(
                    pg_get_serial_sequence('"Roles"', 'id'),
                    COALESCE(MAX("id"), 1),
                    COUNT(*) > 0
                )
                FROM "Roles"`,
            { transaction },
        );

        const [developerRole] = await Role.findOrCreate({
            where: { name: DEVELOPER_ROLE_NAME },
            defaults: {
                name: DEVELOPER_ROLE_NAME,
                description: "Technical system maintenance, monitoring and development",
                isActive: true,
            },
            transaction,
        });

        await Role.update(
            {
                description: "Technical system maintenance, monitoring and development",
            },
            {
                where: { id: developerRole.id },
                transaction,
            },
        );

        const developerPermissions = await Permission.findAll({
            where: { name: DEVELOPER_PERMISSION_NAMES },
            attributes: ["id"],
            transaction,
        });
        if (developerPermissions.length !== DEVELOPER_PERMISSION_NAMES.length) {
            throw new Error("Cannot synchronize permissions: Developer permissions are incomplete.");
        }

        await RolePermission.destroy({
            where: { roleId: developerRole.id },
            transaction,
        });
        await RolePermission.bulkCreate(
            developerPermissions.map((permission) => ({
                roleId: developerRole.id,
                permissionId: permission.id,
                createdAt: now,
                updatedAt: now,
            })),
            { transaction },
        );
    });

    return {
        synchronized: registry.length,
        developerRoleProvisioned: true,
    };
};

module.exports = {
    PERMISSION_REGISTRY,
    ADMIN_BASE_PERMISSIONS,
    DEVELOPER_PERMISSION_NAMES,
    DEVELOPER_ROLE_NAME,
    SUPER_ADMIN_ROLE_NAME,
    NON_DELEGABLE_PERMISSIONS,
    ROLE_MANAGEMENT_PERMISSION,
    ROOT_PERMISSION,
    canAssignPermissionSet,
    canAssignRoleToUser,
    groupPermissionsByModule,
    syncPermissionRegistry,
    validateRegistry,
};
