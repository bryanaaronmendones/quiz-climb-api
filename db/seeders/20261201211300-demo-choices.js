'use strict';

const SET_TITLE = 'QuizClimb Demo: Starter Questions';
const CHOICES_BY_POSITION = [
  [
    ['3', false], ['4', true], ['5', false], ['6', false],
  ],
  [
    ['Square', false], ['Triangle', true], ['Pentagon', false], ['Circle', false],
  ],
  [
    ['30', false], ['45', false], ['60', true], ['90', false],
  ],
  [
    ['Mars', false], ['Earth', true], ['Venus', false], ['Jupiter', false],
  ],
  [
    ['A', true], ['B', false], ['C', false], ['D', false],
  ],
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const questions = await queryInterface.sequelize.query(
      `SELECT q.question_id, q.position
         FROM questions q
         JOIN question_sets s ON s.question_set_id = q.question_set_id
        WHERE s.title = :title
        ORDER BY q.position`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    if (questions.length !== CHOICES_BY_POSITION.length) {
      throw new Error('Demo questions are missing; run the demo-questions seeder first.');
    }

    const rows = [];
    for (const question of questions) {
      for (const [index, [choiceText, isCorrect]] of CHOICES_BY_POSITION[question.position - 1].entries()) {
        rows.push({
          question_id: question.question_id,
          choice_text: choiceText,
          position: index + 1,
          is_correct: isCorrect,
        });
      }
    }
    await queryInterface.bulkInsert('choices', rows, {});
  },

  async down(queryInterface, Sequelize) {
    const questions = await queryInterface.sequelize.query(
      `SELECT q.question_id
         FROM questions q
         JOIN question_sets s ON s.question_set_id = q.question_set_id
        WHERE s.title = :title`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    const ids = questions.map((question) => question.question_id);
    if (ids.length > 0) {
      await queryInterface.bulkDelete('choices', {
        question_id: { [Sequelize.Op.in]: ids },
      }, {});
    }
  },
};
