'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('question_sets', {
      question_set_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      created_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      title: { type: Sequelize.STRING(100), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      is_public: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addConstraint('question_sets', {
      fields: ['created_by_user_id'], type: 'foreign key', name: 'fk_question_sets_creator',
      references: { table: 'users', field: 'user_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('question_sets');
  },
};
