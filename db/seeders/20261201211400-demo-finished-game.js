'use strict';

const JOIN_CODE = '482731';
const SET_TITLE = 'QuizClimb Demo: Starter Questions';
const HOST_SCHOOL_ID = '2099-0001';

module.exports = {
  async up(queryInterface, Sequelize) {
    const sets = await queryInterface.sequelize.query(
      'SELECT question_set_id FROM question_sets WHERE title = :title',
      { type: Sequelize.QueryTypes.SELECT, replacements: { title: SET_TITLE } }
    );
    const hosts = await queryInterface.sequelize.query(
      'SELECT user_id FROM users WHERE school_id = :schoolId',
      { type: Sequelize.QueryTypes.SELECT, replacements: { schoolId: HOST_SCHOOL_ID } }
    );
    if (!sets[0] || !hosts[0]) throw new Error('Demo session parents are missing; run parent seeders first.');

    await queryInterface.bulkInsert('game_sessions', [{
      question_set_id: sets[0].question_set_id,
      host_user_id: hosts[0].user_id,
      join_code: JOIN_CODE,
      status: 'CLOSED',
      created_at: new Date('2026-11-30T09:55:00.000Z'),
      started_at: new Date('2026-11-30T10:00:00.000Z'),
      ended_at: new Date('2026-11-30T10:04:00.000Z'),
    }], {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('game_sessions', { join_code: JOIN_CODE }, {});
  },
};
