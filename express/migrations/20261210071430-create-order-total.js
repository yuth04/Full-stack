"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("OrderTotals", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      orderId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "Orders", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      subtotal: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      discountAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      taxAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      shippingFee: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      totalAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: "USD",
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

    await queryInterface.addIndex("OrderTotals", ["orderId"], {
      unique: true,
      name: "order_totals_order_id_unique",
    });
    await queryInterface.sequelize.query(`
      ALTER TABLE "OrderTotals"
        ADD CONSTRAINT "order_totals_currency_check"
          CHECK ("currency" = 'USD'),
        ADD CONSTRAINT "order_totals_amounts_nonnegative_check"
          CHECK (
            "subtotal" >= 0
            AND "discountAmount" >= 0
            AND "taxAmount" >= 0
            AND "shippingFee" >= 0
            AND "totalAmount" >= 0
          );
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("OrderTotals");
  },
};
