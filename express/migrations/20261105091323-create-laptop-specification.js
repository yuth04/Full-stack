'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('LaptopSpecifications', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'Products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      processor: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },
      generation: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      ram: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      storage: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },
      gpu: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },
      displaySize: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      resolution: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      refreshRate: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      battery: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      operatingSystem: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      weight: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('LaptopSpecifications');
  },
};