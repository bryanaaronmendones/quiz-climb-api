'use strict';

// Added in Week 11 so the owner rule can be tested without changing a seeder
// that has already run on Week 10 checkouts.
const SCHOOL_ID = '2099-0007';

module.exports = {
  async up(queryInterface, Sequelize) {
    const existing = await queryInterface.sequelize.query(
      'SELECT user_id FROM users WHERE school_id = :schoolId',
      { type: Sequelize.QueryTypes.SELECT, replacements: { schoolId: SCHOOL_ID } }
    );
    if (existing.length) return;

    await queryInterface.bulkInsert('users', [{
      school_id: SCHOOL_ID,
      full_name: 'Demo Other Host',
      email: 'other.host@quizclimb.test',
      role: 'HOST',
      created_at: new Date('2026-12-01T08:00:00.000Z'),
    }], {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { school_id: SCHOOL_ID }, {});
  },
};
