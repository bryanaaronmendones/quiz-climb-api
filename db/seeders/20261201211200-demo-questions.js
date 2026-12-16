'use strict';

const SET_TITLE = 'QuizClimb Demo: Starter Questions';
const QUESTIONS = [
  'What is 2 + 2?',
  'Which shape has three sides?',
  'How many minutes are in one hour?',
  'Which planet do humans live on?',
  'What is the first letter of the English alphabet?',
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const sets = await queryInterface.sequelize.query(
      'SELECT question_set_id FROM question_sets WHERE title = :title',
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    if (!sets[0]) throw new Error('Demo question set is missing; run its seeder first.');

    const createdAt = new Date('2026-11-30T08:10:00.000Z');
    await queryInterface.bulkInsert('questions', QUESTIONS.map((prompt, index) => ({
      question_set_id: sets[0].question_set_id,
      prompt,
      position: index + 1,
      time_limit_seconds: 20,
      created_at: createdAt,
    })), {});
  },

  async down(queryInterface, Sequelize) {
    const sets = await queryInterface.sequelize.query(
      'SELECT question_set_id FROM question_sets WHERE title = :title',
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    if (sets[0]) {
      await queryInterface.bulkDelete('questions', { question_set_id: sets[0].question_set_id }, {});
    }
  },
};
