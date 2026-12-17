"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Products", "qty");
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn("Products", "qty", {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
  },
};