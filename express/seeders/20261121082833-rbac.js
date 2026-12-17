'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const ts = { createdAt: now, updatedAt: now };

    // Roles
    await queryInterface.bulkInsert('Roles', [
      { id: 1, name: 'admin', description: 'Full access', isActive: true, ...ts },
      { id: 2, name: 'manager', description: 'Manage products, stock and customers', isActive: true, ...ts },
      { id: 3, name: 'cashier', description: 'Sell and view products', isActive: true, ...ts },
      { id: 4, name: 'customer', description: 'Default role for registered customers', isActive: true, ...ts },
    ]);

    // Permissions: resource.action
    const resources = ['product', 'category', 'brand', 'inventory', 'customer', 'user', 'role'];
    const actions = ['read', 'create', 'update', 'delete'];
    const permissions = [];
    let id = 1;
    resources.forEach((r) =>
      actions.forEach((a) =>
        permissions.push({ id: id++, name: `${r}.${a}`, description: `${a} ${r}`, ...ts })
      )
    );
    await queryInterface.bulkInsert('Permissions', permissions);

    const idOf = (name) => permissions.find((p) => p.name === name).id;

    // Role -> permissions
    const grant = (roleId, names) => names.map((n) => ({ roleId, permissionId: idOf(n), ...ts }));

    const adminPerms = permissions.map((p) => p.name);
    const managerPerms = permissions
      .map((p) => p.name)
      .filter((n) => !n.startsWith('user.') && !n.startsWith('role.'));
    const cashierPerms = [
      'product.read', 'category.read', 'brand.read', 'inventory.read',
      'customer.read', 'customer.create', 'customer.update',
    ];

    await queryInterface.bulkInsert('RolePermissions', [
      ...grant(1, adminPerms),
      ...grant(2, managerPerms),
      ...grant(3, cashierPerms),
    ]);

    // Users (demo passwords, change them)
    const hash = (p) => bcrypt.hashSync(p, 10);
    await queryInterface.bulkInsert('Users', [
      { id: 1, roleId: 1, firstName: 'YuTh', lastName: 'Super-admin', email: 'admin@example.com', password: hash('Admin@123'), isActive: true, ...ts },
      { id: 2, roleId: 2, firstName: 'Manager', lastName: 'Zz', email: 'manager@example.com', password: hash('Manager@123'), isActive: true, ...ts },
      { id: 3, roleId: 3, firstName: 'Cashier', lastName: 'Zz', email: 'cashier@example.com', password: hash('Cashier@123'), isActive: true, ...ts },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('RolePermissions', null, {});
    await queryInterface.bulkDelete('Permissions', null, {});
    await queryInterface.bulkDelete('Roles', null, {});
  },
};