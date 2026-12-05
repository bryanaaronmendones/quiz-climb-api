'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      user_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: Sequelize.STRING(32), allowNull: false },
      full_name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(254), allowNull: false },
      role: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'PLAYER' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addConstraint('users', {
      fields: ['school_id'], type: 'unique', name: 'uq_users_school_id',
    });
    await queryInterface.addConstraint('users', {
      fields: ['email'], type: 'unique', name: 'uq_users_email',
    });
    await queryInterface.addConstraint('users', {
      fields: ['role'], type: 'check', name: 'ck_users_role',
      where: { role: ['PLAYER', 'HOST', 'ADMIN'] },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
