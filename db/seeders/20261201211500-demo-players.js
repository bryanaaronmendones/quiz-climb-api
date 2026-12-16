'use strict';

const JOIN_CODE = '482731';
const PLAYER_SCHOOL_IDS = ['2099-0002', '2099-0003', '2099-0004', '2099-0005'];

module.exports = {
  async up(queryInterface, Sequelize) {
    const sessions = await queryInterface.sequelize.query(
      'SELECT session_id FROM game_sessions WHERE join_code = :joinCode',
      { type: Sequelize.QueryTypes.SELECT, replacements: { joinCode: JOIN_CODE } }
    );
    if (!sessions[0]) throw new Error('Demo game session is missing; run its seeder first.');

    const users = await queryInterface.sequelize.query(
      `SELECT user_id, school_id FROM users
        WHERE school_id IN (:schoolIds)
        ORDER BY school_id`,
      { type: Sequelize.QueryTypes.SELECT, replacements: { schoolIds: PLAYER_SCHOOL_IDS } }
    );
    if (users.length !== PLAYER_SCHOOL_IDS.length) {
      throw new Error('Demo player accounts are missing; run the demo-users seeder first.');
    }

    const userBySchoolId = new Map(users.map((user) => [user.school_id, user.user_id]));
    const sessionId = sessions[0].session_id;
    const rows = [
      { schoolId: '2099-0002', nickname: 'Peak One', score: 5000, stage: 5, finished: '2026-11-30T10:02:10.000Z' },
      { schoolId: '2099-0003', nickname: 'Peak Two', score: 5000, stage: 5, finished: '2026-11-30T10:02:25.000Z' },
      { schoolId: '2099-0004', nickname: 'Trail Three', score: 3000, stage: 5, finished: '2026-11-30T10:02:40.000Z' },
      { schoolId: '2099-0005', nickname: 'Early Exit', score: 1000, stage: 1, finished: null },
    ].map((player) => ({
      session_id: sessionId,
      user_id: userBySchoolId.get(player.schoolId),
      nickname: player.nickname,
      score: player.score,
      highest_stage_reached: player.stage,
      joined_at: new Date('2026-11-30T10:00:00.000Z'),
      finished_at: player.finished ? new Date(player.finished) : null,
    }));

    await queryInterface.bulkInsert('players', rows, {});
  },

  async down(queryInterface, Sequelize) {
    const sessions = await queryInterface.sequelize.query(
      'SELECT session_id FROM game_sessions WHERE join_code = :joinCode',
      { type: Sequelize.QueryTypes.SELECT, replacements: { joinCode: JOIN_CODE } }
    );
    if (sessions[0]) {
      await queryInterface.bulkDelete('players', { session_id: sessions[0].session_id }, {});
    }
  },
};
