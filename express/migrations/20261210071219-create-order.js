"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Orders", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      orderNumber: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      customerId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      cashierId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      orderType: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: "pos",
      },
      status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "pending",
      },
      paymentStatus: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "unpaid",
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex("Orders", ["customerId"]);
    await queryInterface.addIndex("Orders", ["cashierId"]);
    await queryInterface.addIndex("Orders", ["status"]);
    await queryInterface.addIndex("Orders", ["paymentStatus"]);
    await queryInterface.addIndex("Orders", ["createdAt"]);
    await queryInterface.sequelize.query(`
      ALTER TABLE "Orders"
        ADD CONSTRAINT "orders_type_check"
          CHECK ("orderType" IN ('pos', 'online')),
        ADD CONSTRAINT "orders_status_check"
          CHECK ("status" IN ('pending', 'processing', 'completed', 'cancelled')),
        ADD CONSTRAINT "orders_payment_status_check"
          CHECK ("paymentStatus" IN (
            'unpaid', 'partially_paid', 'paid', 'refunded', 'partially_refunded'
          ));
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Orders");
  },
};
