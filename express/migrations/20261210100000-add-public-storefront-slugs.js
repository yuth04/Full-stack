"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        "Products",
        "slug",
        {
          type: Sequelize.STRING(200),
          allowNull: true,
        },
        { transaction },
      );
      await queryInterface.addColumn(
        "Categories",
        "slug",
        {
          type: Sequelize.STRING(200),
          allowNull: true,
        },
        { transaction },
      );

      await queryInterface.sequelize.query(
        `UPDATE "Products"
         SET "slug" =
           COALESCE(
             NULLIF(
               RTRIM(
                 LEFT(
                   REGEXP_REPLACE(
                     LOWER(REGEXP_REPLACE(COALESCE("productName", ''), '[^a-zA-Z0-9]+', '-', 'g')),
                     '(^-+|-+$)',
                     '',
                     'g'
                   ),
                   180
                 ),
                 '-'
               ),
               ''
             ),
             'product'
           ) || '-' || "id"::text`,
        { transaction },
      );
      await queryInterface.sequelize.query(
        `UPDATE "Categories"
         SET "slug" =
           COALESCE(
             NULLIF(
               RTRIM(
                 LEFT(
                   REGEXP_REPLACE(
                     LOWER(REGEXP_REPLACE(COALESCE("name", ''), '[^a-zA-Z0-9]+', '-', 'g')),
                     '(^-+|-+$)',
                     '',
                     'g'
                   ),
                   180
                 ),
                 '-'
               ),
               ''
             ),
             'category'
           ) || '-' || "id"::text`,
        { transaction },
      );

      await queryInterface.changeColumn(
        "Products",
        "slug",
        {
          type: Sequelize.STRING(200),
          allowNull: false,
        },
        { transaction },
      );
      await queryInterface.changeColumn(
        "Categories",
        "slug",
        {
          type: Sequelize.STRING(200),
          allowNull: false,
        },
        { transaction },
      );
      await queryInterface.addIndex("Products", ["slug"], {
        unique: true,
        name: "products_slug_unique",
        transaction,
      });
      await queryInterface.addIndex("Categories", ["slug"], {
        unique: true,
        name: "categories_slug_unique",
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeIndex(
        "Products",
        "products_slug_unique",
        { transaction },
      );
      await queryInterface.removeIndex(
        "Categories",
        "categories_slug_unique",
        { transaction },
      );
      await queryInterface.removeColumn("Products", "slug", { transaction });
      await queryInterface.removeColumn("Categories", "slug", { transaction });
    });
  },
};
