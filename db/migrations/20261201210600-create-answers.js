'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('answers', {
      answer_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      player_id: { type: Sequelize.INTEGER, allowNull: false },
      question_id: { type: Sequelize.INTEGER, allowNull: false },
      choice_id: { type: Sequelize.INTEGER, allowNull: true },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false },
      response_time_ms: { type: Sequelize.INTEGER, allowNull: false },
      points_awarded: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      answered_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addConstraint('answers', {
      fields: ['player_id'], type: 'foreign key', name: 'fk_answers_player',
      references: { table: 'players', field: 'player_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('answers', {
      fields: ['question_id'], type: 'foreign key', name: 'fk_answers_question',
      references: { table: 'questions', field: 'question_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('answers', {
      fields: ['player_id', 'question_id'], type: 'unique', name: 'uq_one_answer',
    });
    await queryInterface.addConstraint('answers', {
      fields: ['response_time_ms'], type: 'check', name: 'ck_answers_response_time_nonnegative',
      where: { response_time_ms: { [Sequelize.Op.gte]: 0 } },
    });
    await queryInterface.addConstraint('answers', {
      fields: ['points_awarded'], type: 'check', name: 'ck_answers_points_nonnegative',
      where: { points_awarded: { [Sequelize.Op.gte]: 0 } },
    });

    await queryInterface.sequelize.query(
      `ALTER TABLE "answers"
       ADD CONSTRAINT "fk_answers_choice_question"
       FOREIGN KEY ("choice_id", "question_id")
       REFERENCES "choices" ("choice_id", "question_id")
       ON DELETE RESTRICT ON UPDATE CASCADE`
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "answers"
       ADD CONSTRAINT "ck_answers_timeout_incorrect"
       CHECK ("choice_id" IS NOT NULL OR "is_correct" = false)`
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('answers');
  },
};
