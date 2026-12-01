'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('players', {
      player_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: Sequelize.INTEGER, allowNull: false },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      nickname: { type: Sequelize.STRING(24), allowNull: false },
      score: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      highest_stage_reached: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      joined_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      finished_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addConstraint('players', {
      fields: ['session_id'], type: 'foreign key', name: 'fk_players_session',
      references: { table: 'game_sessions', field: 'session_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('players', {
      fields: ['user_id'], type: 'foreign key', name: 'fk_players_user',
      references: { table: 'users', field: 'user_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('players', {
      fields: ['session_id', 'user_id'], type: 'unique', name: 'uq_one_seat',
    });
    await queryInterface.addConstraint('players', {
      fields: ['session_id', 'nickname'], type: 'unique', name: 'uq_player_nickname',
    });
    await queryInterface.addConstraint('players', {
      fields: ['score'], type: 'check', name: 'ck_players_score_nonnegative',
      where: { score: { [Sequelize.Op.gte]: 0 } },
    });
    await queryInterface.addConstraint('players', {
      fields: ['highest_stage_reached'], type: 'check', name: 'ck_players_stage_nonnegative',
      where: { highest_stage_reached: { [Sequelize.Op.gte]: 0 } },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('players');
  },
};
