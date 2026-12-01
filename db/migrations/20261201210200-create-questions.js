'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('questions', {
      question_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      question_set_id: { type: Sequelize.INTEGER, allowNull: false },
      prompt: { type: Sequelize.TEXT, allowNull: false },
      position: { type: Sequelize.SMALLINT, allowNull: false },
      time_limit_seconds: { type: Sequelize.SMALLINT, allowNull: false, defaultValue: 20 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addConstraint('questions', {
      fields: ['question_set_id'], type: 'foreign key', name: 'fk_questions_question_set',
      references: { table: 'question_sets', field: 'question_set_id' },
      onDelete: 'CASCADE', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('questions', {
      fields: ['question_set_id', 'position'], type: 'unique', name: 'uq_questions_set_position',
    });
    await queryInterface.addConstraint('questions', {
      fields: ['position'], type: 'check', name: 'ck_questions_position_positive',
      where: { position: { [Sequelize.Op.gt]: 0 } },
    });
    await queryInterface.addConstraint('questions', {
      fields: ['time_limit_seconds'], type: 'check', name: 'ck_questions_time_positive',
      where: { time_limit_seconds: { [Sequelize.Op.gt]: 0 } },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('questions');
  },
};
