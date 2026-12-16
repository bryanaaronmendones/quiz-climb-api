// Mirrors the Week 10 question_sets migration.
module.exports = (sequelize, DataTypes) => sequelize.define('QuestionSet', {
  question_set_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  created_by_user_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  is_public: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  cover_url: { type: DataTypes.STRING(500), allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false },
  updated_at: { type: DataTypes.DATE, allowNull: false },
}, {
  tableName: 'question_sets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});
