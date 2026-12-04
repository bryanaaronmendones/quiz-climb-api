'use strict';

const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

// Coursework-only password for the fictional accounts inserted by the demo seeders.
const DEMO_PASSWORD = 'ClimbDemo2026!';
const DEMO_SCHOOL_IDS = [
  '2099-0001', '2099-0002', '2099-0003', '2099-0004',
  '2099-0005', '2099-0006', '2099-0007',
];

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { password_hash: null }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: null },
      { school_id: { [Op.in]: DEMO_SCHOOL_IDS } }
    );
  },
};
