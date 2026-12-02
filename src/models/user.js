// Mirrors the existing Week 10 users migration; the model does not alter the table.
module.exports = (sequelize, DataTypes) => sequelize.define('User', {
  user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  school_id: { type: DataTypes.STRING(32), allowNull: false, unique: true },
  full_name: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
  role: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'PLAYER' },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});
