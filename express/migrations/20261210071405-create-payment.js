"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Payments", {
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
      receivedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      paymentMethod: {
        type: Sequelize.STRING(30),
        allowNull: false,
      },
      paymentType: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: "payment",
      },
      refundOfPaymentId: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: "USD",
      },
      exchangeRate: {
        type: Sequelize.DECIMAL(18, 6),
        allowNull: true,
      },
      idempotencyKey: {
        type: Sequelize.STRING(150),
        allowNull: true,
        unique: true,
      },
      cashTendered: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },
      changeAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      referenceNumber: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "pending",
      },
      paidAt: {
        type: Sequelize.DATE,
        allowNull: true,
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

    await queryInterface.addIndex("Payments", ["orderId"]);
    await queryInterface.addIndex("Payments", ["receivedBy"]);
    await queryInterface.addIndex("Payments", ["status"]);
    await queryInterface.addIndex("Payments", ["referenceNumber"]);
    await queryInterface.addIndex("Payments", ["id", "orderId"], {
      unique: true,
      name: "payments_id_order_id_unique",
    });
    await queryInterface.sequelize.query(`
      ALTER TABLE "Payments"
        ADD CONSTRAINT "payments_refund_same_order_fk"
          FOREIGN KEY ("refundOfPaymentId", "orderId")
          REFERENCES "Payments" ("id", "orderId")
          ON UPDATE CASCADE ON DELETE RESTRICT;

      ALTER TABLE "Payments"
        ADD CONSTRAINT "payments_method_check"
          CHECK ("paymentMethod" IN ('cash', 'qr', 'bank_transfer', 'card', 'other')),
        ADD CONSTRAINT "payments_type_check"
          CHECK ("paymentType" IN ('payment', 'refund')),
        ADD CONSTRAINT "payments_refund_reference_check"
          CHECK (
            ("paymentType" = 'refund' AND "refundOfPaymentId" IS NOT NULL)
            OR ("paymentType" = 'payment' AND "refundOfPaymentId" IS NULL)
          ),
        ADD CONSTRAINT "payments_status_check"
          CHECK ("status" IN ('pending', 'completed', 'failed', 'cancelled', 'refunded')),
        ADD CONSTRAINT "payments_amount_check"
          CHECK ("amount" > 0),
        ADD CONSTRAINT "payments_currency_check"
          CHECK ("currency" IN ('USD', 'KHR')),
        ADD CONSTRAINT "payments_exchange_rate_check"
          CHECK (
            ("exchangeRate" IS NULL OR "exchangeRate" > 0)
            AND ("currency" <> 'KHR' OR "exchangeRate" IS NOT NULL)
          ),
        ADD CONSTRAINT "payments_cash_tender_check"
          CHECK (
            (
              "paymentType" = 'refund'
              AND "cashTendered" IS NULL
              AND "changeAmount" = 0
            )
            OR (
              "paymentType" = 'payment'
              AND "paymentMethod" = 'cash'
              AND (
                "status" <> 'completed'
                OR (
                  "cashTendered" IS NOT NULL
                  AND "cashTendered" >= "amount"
                  AND "changeAmount" = "cashTendered" - "amount"
                )
              )
              AND (
                ("cashTendered" IS NULL AND "changeAmount" = 0)
                OR (
                  "cashTendered" >= "amount"
                  AND "changeAmount" = "cashTendered" - "amount"
                )
              )
            )
            OR (
              "paymentType" = 'payment'
              AND "paymentMethod" <> 'cash'
              AND "cashTendered" IS NULL
              AND "changeAmount" = 0
            )
          );

      CREATE OR REPLACE FUNCTION prevent_completed_payment_mutation()
      RETURNS trigger AS $$
      BEGIN
        IF OLD."status" IN ('completed', 'refunded') THEN
          RAISE EXCEPTION 'Completed payment records are immutable; create a refund entry instead.';
        END IF;
        IF TG_OP = 'DELETE' THEN
          RETURN OLD;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      CREATE TRIGGER payments_completed_immutable
        BEFORE UPDATE OR DELETE ON "Payments"
        FOR EACH ROW EXECUTE FUNCTION prevent_completed_payment_mutation();
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS payments_completed_immutable ON "Payments";
      DROP FUNCTION IF EXISTS prevent_completed_payment_mutation();
    `);
    await queryInterface.dropTable("Payments");
  },
};
