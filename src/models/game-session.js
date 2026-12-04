// Mirrors the Week 10 game_sessions migration. The server creates join_code;
// clients only receive the public six-digit code.
module.exports = (sequelize, DataTypes) => sequelize.define('GameSession', {
  session_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  question_set_id: { type: DataTypes.INTEGER, allowNull: false },
  host_user_id: { type: DataTypes.INTEGER, allowNull: false },
  join_code: { type: DataTypes.CHAR(6), allowNull: false },
  status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'WAITING' },
  current_position: { type: DataTypes.SMALLINT, allowNull: true },
  question_started_at: { type: DataTypes.DATE, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false },
  started_at: { type: DataTypes.DATE, allowNull: true },
  ended_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'game_sessions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});
