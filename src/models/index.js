// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);

User.hasMany(QuestionSet, { foreignKey: 'created_by_user_id', as: 'questionSets' });
QuestionSet.belongsTo(User, { foreignKey: 'created_by_user_id', as: 'creator' });

QuestionSet.hasMany(GameSession, { foreignKey: 'question_set_id', as: 'gameSessions' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });
User.hasMany(GameSession, { foreignKey: 'host_user_id', as: 'hostedSessions' });
GameSession.belongsTo(User, { foreignKey: 'host_user_id', as: 'host' });
GameSession.hasMany(Player, { foreignKey: 'session_id', as: 'players' });
Player.belongsTo(GameSession, { foreignKey: 'session_id', as: 'session' });
User.hasMany(Player, { foreignKey: 'user_id', as: 'playerSeats' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, Sequelize, DataTypes, User, QuestionSet, GameSession, Player };
