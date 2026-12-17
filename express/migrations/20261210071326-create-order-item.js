"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("OrderItems", {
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
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "Products", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      variantId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "ProductVariants", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      productName: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      sku: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      variantName: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      unitPrice: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      quantity: {
        type: Sequelize.INTEGER,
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
      subtotal: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      total: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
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

    await queryInterface.addIndex("OrderItems", ["orderId"]);
    await queryInterface.addIndex("OrderItems", ["productId"]);
    await queryInterface.addIndex("OrderItems", ["variantId"]);
    await queryInterface.sequelize.query(`
      ALTER TABLE "OrderItems"
        ADD CONSTRAINT "order_items_quantity_check"
          CHECK ("quantity" > 0),
        ADD CONSTRAINT "order_items_amounts_nonnegative_check"
          CHECK (
            "unitPrice" >= 0
            AND "discountAmount" >= 0
            AND "taxAmount" >= 0
            AND "subtotal" >= 0
            AND "total" >= 0
          );
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("OrderItems");
  },
};
