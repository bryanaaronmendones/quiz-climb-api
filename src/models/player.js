// Mirrors the Week 10 players migration. A player row is one account's seat in
// one game; uq_one_seat makes rejoining return this same row and score.
module.exports = (sequelize, DataTypes) => sequelize.define('Player', {
  player_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  session_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  nickname: { type: DataTypes.STRING(24), allowNull: false },
  score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  highest_stage_reached: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  joined_at: { type: DataTypes.DATE, allowNull: false },
  finished_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'players',
  timestamps: true,
  createdAt: 'joined_at',
  updatedAt: false,
});
