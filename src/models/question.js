module.exports = (sequelize, DataTypes) => sequelize.define('Question', {
  question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  question_set_id: { type: DataTypes.INTEGER, allowNull: false },
  prompt: { type: DataTypes.TEXT, allowNull: false },
  position: { type: DataTypes.SMALLINT, allowNull: false },
  time_limit_seconds: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 20 },
  created_at: { type: DataTypes.DATE, allowNull: false },
}, {
  tableName: 'questions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});
