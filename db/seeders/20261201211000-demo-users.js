'use strict';

const SCHOOL_IDS = [
  '2099-0001', '2099-0002', '2099-0003',
  '2099-0004', '2099-0005', '2099-0006',
];

module.exports = {
  async up(queryInterface) {
    const createdAt = new Date('2026-11-30T08:00:00.000Z');
    await queryInterface.bulkInsert('users', [
      { school_id: SCHOOL_IDS[0], full_name: 'Demo Host', email: 'host@quizclimb.test', role: 'HOST', created_at: createdAt },
      { school_id: SCHOOL_IDS[1], full_name: 'Demo Player One', email: 'player.one@quizclimb.test', role: 'PLAYER', created_at: createdAt },
      { school_id: SCHOOL_IDS[2], full_name: 'Demo Player Two', email: 'player.two@quizclimb.test', role: 'PLAYER', created_at: createdAt },
      { school_id: SCHOOL_IDS[3], full_name: 'Demo Player Three', email: 'player.three@quizclimb.test', role: 'PLAYER', created_at: createdAt },
      { school_id: SCHOOL_IDS[4], full_name: 'Demo Early Exit', email: 'early.exit@quizclimb.test', role: 'PLAYER', created_at: createdAt },
      { school_id: SCHOOL_IDS[5], full_name: 'Demo Never Joined', email: 'never.joined@quizclimb.test', role: 'PLAYER', created_at: createdAt },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', {
      school_id: { [Sequelize.Op.in]: SCHOOL_IDS },
    }, {});
  },
};
