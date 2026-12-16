'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('game_sessions', {
      session_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      question_set_id: { type: Sequelize.INTEGER, allowNull: false },
      host_user_id: { type: Sequelize.INTEGER, allowNull: false },
      join_code: { type: Sequelize.CHAR(6), allowNull: false },
      status: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'WAITING' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      started_at: { type: Sequelize.DATE, allowNull: true },
      ended_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addConstraint('game_sessions', {
      fields: ['question_set_id'], type: 'foreign key', name: 'fk_game_sessions_question_set',
      references: { table: 'question_sets', field: 'question_set_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('game_sessions', {
      fields: ['host_user_id'], type: 'foreign key', name: 'fk_game_sessions_host',
      references: { table: 'users', field: 'user_id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE',
    });
    await queryInterface.addConstraint('game_sessions', {
      fields: ['join_code'], type: 'unique', name: 'uq_game_sessions_join_code',
    });
    await queryInterface.addConstraint('game_sessions', {
      fields: ['status'], type: 'check', name: 'ck_game_sessions_status',
      where: { status: ['WAITING', 'RUNNING', 'CLOSED'] },
    });

    await queryInterface.sequelize.query(
      `ALTER TABLE "game_sessions"
       ADD CONSTRAINT "ck_game_sessions_join_code_digits"
       CHECK ("join_code" ~ '^[0-9]{6}$')`
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "game_sessions"
       ADD CONSTRAINT "ck_game_sessions_time_order"
       CHECK ("ended_at" IS NULL OR "started_at" IS NULL OR "ended_at" >= "started_at")`
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "game_sessions"
       ADD CONSTRAINT "ck_game_sessions_running_started"
       CHECK ("status" <> 'RUNNING' OR "started_at" IS NOT NULL)`
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "game_sessions"
       ADD CONSTRAINT "ck_game_sessions_closed_ended"
       CHECK ("status" <> 'CLOSED' OR "ended_at" IS NOT NULL)`
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('game_sessions');
  },
};
