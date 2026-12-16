'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('game_sessions', 'current_position', {
      type: Sequelize.SMALLINT,
      allowNull: true,
    });
    await queryInterface.addColumn('game_sessions', 'question_started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.sequelize.query(
      `UPDATE "game_sessions"
          SET "current_position" = 1,
              "question_started_at" = NOW()
        WHERE "status" = 'RUNNING'`
    );
    await queryInterface.addConstraint('game_sessions', {
      fields: ['current_position'],
      type: 'check',
      name: 'ck_game_sessions_current_position_positive',
      where: { current_position: { [Sequelize.Op.gt]: 0 } },
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('game_sessions', 'ck_game_sessions_current_position_positive');
    await queryInterface.removeColumn('game_sessions', 'question_started_at');
    await queryInterface.removeColumn('game_sessions', 'current_position');
  },
};
