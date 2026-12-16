'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('choices', {
      choice_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      question_id: { type: Sequelize.INTEGER, allowNull: false },
      choice_text: { type: Sequelize.TEXT, allowNull: false },
      position: { type: Sequelize.SMALLINT, allowNull: false },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    });

    await queryInterface.addConstraint('choices', {
      fields: ['question_id'], type: 'foreign key', name: 'fk_choices_question',
      references: { table: 'questions', field: 'question_id' },
      onDelete: 'CASCADE', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('choices', {
      fields: ['question_id', 'position'], type: 'unique', name: 'uq_choices_question_position',
    });
    await queryInterface.addConstraint('choices', {
      fields: ['choice_id', 'question_id'], type: 'unique', name: 'uq_choices_id_question',
    });
    await queryInterface.addConstraint('choices', {
      fields: ['position'], type: 'check', name: 'ck_choices_position_positive',
      where: { position: { [Sequelize.Op.gt]: 0 } },
    });
    await queryInterface.addIndex('choices', ['question_id'], {
      name: 'uq_choices_one_correct', unique: true, where: { is_correct: true },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('choices');
  },
};
