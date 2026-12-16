'use strict';

const TITLE = 'QuizClimb Demo: Starter Questions';
const HOST_SCHOOL_ID = '2099-0001';

module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.sequelize.query(
      'SELECT user_id FROM users WHERE school_id = :schoolId',
      { type: Sequelize.QueryTypes.SELECT, replacements: { schoolId: HOST_SCHOOL_ID } }
    );
    if (!users[0]) throw new Error('Demo host account is missing; run the demo-users seeder first.');

    const now = new Date('2026-11-30T08:05:00.000Z');
    await queryInterface.bulkInsert('question_sets', [{
      created_by_user_id: users[0].user_id,
      title: TITLE,
      description: 'Five short sample questions for a QuizClimb demo session.',
      is_public: true,
      created_at: now,
      updated_at: now,
    }], {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('question_sets', { title: TITLE }, {});
  },
};
