"use strict";

const EXTENSION_PERMISSIONS = [
  ["dashboard.read", "read dashboard"],
  ["product_variant.read", "read product_variant"],
  ["product_variant.create", "create product_variant"],
  ["product_variant.update", "update product_variant"],
  ["product_variant.delete", "delete product_variant"],
  ["laptop_specification.read", "read laptop_specification"],
  ["laptop_specification.create", "create laptop_specification"],
  ["laptop_specification.update", "update laptop_specification"],
  ["laptop_specification.delete", "delete laptop_specification"],
  ["user.assign_role", "assign user role"],
  ["role.assign_permissions", "assign role permissions"],
];

const grantsByRole = {
  admin: EXTENSION_PERMISSIONS.map(([name]) => name),
  manager: [
    "dashboard.read",
    "product_variant.read",
    "product_variant.create",
    "product_variant.update",
    "product_variant.delete",
    "laptop_specification.read",
    "laptop_specification.create",
    "laptop_specification.update",
    "laptop_specification.delete",
  ],
  cashier: [
    "dashboard.read",
    "product_variant.read",
    "laptop_specification.read",
  ],
  customer: [],
};

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const now = new Date();
      const names = EXTENSION_PERMISSIONS.map(([name]) => name);
      const currentPermissions = await queryInterface.select(
        null,
        "Permissions",
        {
          attributes: ["id", "name"],
          where: { name: names },
          transaction,
        },
      );
      const currentNames = new Set(currentPermissions.map(({ name }) => name));
      const missingPermissions = EXTENSION_PERMISSIONS
        .filter(([name]) => !currentNames.has(name))
        .map(([name, description]) => ({
          name,
          description,
          createdAt: now,
          updatedAt: now,
        }));

      if (missingPermissions.length) {
        await queryInterface.bulkInsert(
          "Permissions",
          missingPermissions,
          { transaction },
        );
      }

      const permissions = await queryInterface.select(null, "Permissions", {
        attributes: ["id", "name"],
        where: { name: names },
        transaction,
      });
      const permissionIdByName = new Map(
        permissions.map((permission) => [permission.name, permission.id]),
      );
      const roles = await queryInterface.select(null, "Roles", {
        attributes: ["id", "name"],
        where: { name: Object.keys(grantsByRole) },
        transaction,
      });

      for (const role of roles) {
        const permittedIds = (grantsByRole[role.name] || [])
          .map((name) => permissionIdByName.get(name))
          .filter((id) => id !== undefined);
        if (!permittedIds.length) continue;

        const assignments = await queryInterface.select(
          null,
          "RolePermissions",
          {
            attributes: ["permissionId"],
            where: { roleId: role.id, permissionId: permittedIds },
            transaction,
          },
        );
        const assignedIds = new Set(
          assignments.map(({ permissionId }) => permissionId),
        );
        const missingAssignments = permittedIds
          .filter((permissionId) => !assignedIds.has(permissionId))
          .map((permissionId) => ({
            roleId: role.id,
            permissionId,
            createdAt: now,
            updatedAt: now,
          }));

        if (missingAssignments.length) {
          await queryInterface.bulkInsert(
            "RolePermissions",
            missingAssignments,
            { transaction },
          );
        }
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const names = EXTENSION_PERMISSIONS.map(([name]) => name);
      const permissions = await queryInterface.select(null, "Permissions", {
        attributes: ["id"],
        where: { name: names },
        transaction,
      });
      const permissionIds = permissions.map(({ id }) => id);
      if (permissionIds.length) {
        await queryInterface.bulkDelete(
          "RolePermissions",
          { permissionId: permissionIds },
          { transaction },
        );
        await queryInterface.bulkDelete(
          "Permissions",
          { id: permissionIds },
          { transaction },
        );
      }
    });
  },
};
