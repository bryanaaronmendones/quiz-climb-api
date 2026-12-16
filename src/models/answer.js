module.exports = (sequelize, DataTypes) => sequelize.define('Answer', {
  answer_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  player_id: { type: DataTypes.INTEGER, allowNull: false },
  question_id: { type: DataTypes.INTEGER, allowNull: false },
  choice_id: { type: DataTypes.INTEGER, allowNull: true },
  is_correct: { type: DataTypes.BOOLEAN, allowNull: false },
  response_time_ms: { type: DataTypes.INTEGER, allowNull: false },
  points_awarded: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  answered_at: { type: DataTypes.DATE, allowNull: false },
}, {
  tableName: 'answers',
  timestamps: true,
  createdAt: 'answered_at',
  updatedAt: false,
});
