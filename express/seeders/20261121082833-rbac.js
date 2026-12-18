
'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const now = new Date();
    const timestamps = {
      createdAt: now,
      updatedAt: now,
    };

    // Insert or retrieve an existing record.
    const ensureRecord = async (table, uniqueColumn, record) => {
      const quote = queryInterface.quoteIdentifier.bind(queryInterface);

      const [existing] = await sequelize.query(
        `SELECT * FROM ${quote(table)}
         WHERE ${quote(uniqueColumn)} = :uniqueValue
         LIMIT 1`,
        {
          replacements: {
            uniqueValue: record[uniqueColumn],
          },
        }
      );

      if (existing.length) return existing[0];

      const columns = Object.keys(record);
      const columnNames = columns.map(quote).join(', ');
      const values = columns.map((column) => `:${column}`).join(', ');

      const [inserted] = await sequelize.query(
        `INSERT INTO ${quote(table)}
         (${columnNames})
         VALUES (${values})
         RETURNING *`,
        {
          replacements: record,
        }
      );

      return inserted[0];
    };

    // 1. Roles
    const rolesData = [
      {
        name: 'admin',
        description: 'Full access',
        isActive: true,
      },
      {
        name: 'manager',
        description: 'Manage products, stock and customers',
        isActive: true,
      },
      {
        name: 'cashier',
        description: 'Sell and view products',
        isActive: true,
      },
      {
        name: 'customer',
        description: 'Default role for registered customers',
        isActive: true,
      },
    ];

    const roles = {};

    for (const role of rolesData) {
      const result = await ensureRecord('Roles', 'name', {
        ...role,
        ...timestamps,
      });

      roles[result.name] = result;
    }

    // 2. Permissions
    const resources = [
      'product',
      'category',
      'brand',
      'inventory',
      'customer',
      'user',
      'role',
    ];

    const actions = ['read', 'create', 'update', 'delete'];

    const permissions = {};

    for (const resource of resources) {
      for (const action of actions) {
        const name = `${resource}.${action}`;

        const result = await ensureRecord(
          'Permissions',
          'name',
          {
            name,
            description: `${action} ${resource}`,
            ...timestamps,
          }
        );

        permissions[name] = result;
      }
    }

    // 3. Role permissions
    const rolePermissions = {
      admin: Object.keys(permissions),

      manager: Object.keys(permissions).filter(
        (name) =>
          !name.startsWith('user.') &&
          !name.startsWith('role.')
      ),

      cashier: [
        'product.read',
        'category.read',
        'brand.read',
        'inventory.read',
        'customer.read',
        'customer.create',
        'customer.update',
      ],
    };

    for (const [roleName, permissionNames] of Object.entries(
      rolePermissions
    )) {
      const role = roles[roleName];

      for (const permissionName of permissionNames) {
        const permission = permissions[permissionName];

        const [existing] = await sequelize.query(
          `
            SELECT 1
            FROM "RolePermissions"
            WHERE "roleId" = :roleId
              AND "permissionId" = :permissionId
            LIMIT 1
          `,
          {
            replacements: {
              roleId: role.id,
              permissionId: permission.id,
            },
          }
        );

        if (existing.length === 0) {
          await queryInterface.bulkInsert('RolePermissions', [
            {
              roleId: role.id,
              permissionId: permission.id,
              ...timestamps,
            },
          ]);
        }
      }
    }

    // 4. Demo users
    const demoUsers = [
      {
        roleName: 'admin',
        firstName: 'YuTh',
        lastName: 'Super-admin',
        email: 'admin@example.com',
        password: 'Admin@123',
      },
      {
        roleName: 'manager',
        firstName: 'Manager',
        lastName: 'Zz',
        email: 'manager@example.com',
        password: 'Manager@123',
      },
      {
        roleName: 'cashier',
        firstName: 'Cashier',
        lastName: 'Zz',
        email: 'cashier@example.com',
        password: 'Cashier@123',
      },
    ];

    for (const user of demoUsers) {
      const { roleName, password, ...userData } = user;

      await ensureRecord('Users', 'email', {
        ...userData,
        roleId: roles[roleName].id,
        password: await bcrypt.hash(password, 10),
        isActive: true,
        ...timestamps,
      });
    }

    console.info('Technova roles, permissions and demo users seeded.');
  },

  async down() {
    // Intentionally non-destructive.
    // Existing roles, permissions and users may be used by the application.
  },
};
