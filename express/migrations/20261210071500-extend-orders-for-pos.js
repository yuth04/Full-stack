"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Orders", "warehouseId", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: "Warehouses", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
    await queryInterface.addColumn("Orders", "idempotencyKey", {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await queryInterface.addColumn("Orders", "idempotencyHash", {
      type: Sequelize.STRING(64),
      allowNull: true,
    });
    await queryInterface.addIndex("Orders", ["warehouseId"]);
    await queryInterface.addIndex("Orders", ["idempotencyKey"], {
      unique: true,
      name: "orders_idempotency_key_unique",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("Orders", "orders_idempotency_key_unique");
    await queryInterface.removeIndex("Orders", ["warehouseId"]);
    await queryInterface.removeColumn("Orders", "idempotencyHash");
    await queryInterface.removeColumn("Orders", "idempotencyKey");
    await queryInterface.removeColumn("Orders", "warehouseId");
  },
};
