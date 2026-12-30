
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SessionEvents', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      sessionId: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Sessions',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      userId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      eventType: {
        allowNull: false,
        type: Sequelize.STRING(50),
      },

      ipAddress: {
        allowNull: true,
        type: Sequelize.STRING(45),
      },

      userAgent: {
        allowNull: true,
        type: Sequelize.TEXT,
      },

      metadata: {
        allowNull: true,
        type: Sequelize.JSONB,
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex(
      'SessionEvents',
      ['sessionId', 'createdAt'],
      { name: 'session_events_session_created_idx' }
    );

    await queryInterface.addIndex(
      'SessionEvents',
      ['userId', 'createdAt'],
      { name: 'session_events_user_created_idx' }
    );

    await queryInterface.addIndex(
      'SessionEvents',
      ['eventType', 'createdAt'],
      { name: 'session_events_type_created_idx' }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SessionEvents');
  },
};
