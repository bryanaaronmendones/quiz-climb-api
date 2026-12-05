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
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

User.hasMany(QuestionSet, { foreignKey: 'created_by_user_id', as: 'questionSets' });
QuestionSet.belongsTo(User, { foreignKey: 'created_by_user_id', as: 'creator' });

QuestionSet.hasMany(GameSession, { foreignKey: 'question_set_id', as: 'gameSessions' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });
QuestionSet.hasMany(Question, { foreignKey: 'question_set_id', as: 'questions' });
Question.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });
Question.hasMany(Choice, { foreignKey: 'question_id', as: 'choices' });
Choice.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
Question.hasMany(Answer, { foreignKey: 'question_id', as: 'answers' });
Answer.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
Choice.hasMany(Answer, { foreignKey: 'choice_id', as: 'answers' });
Answer.belongsTo(Choice, { foreignKey: 'choice_id', as: 'choice' });
User.hasMany(GameSession, { foreignKey: 'host_user_id', as: 'hostedSessions' });
GameSession.belongsTo(User, { foreignKey: 'host_user_id', as: 'host' });
GameSession.hasMany(Player, { foreignKey: 'session_id', as: 'players' });
Player.belongsTo(GameSession, { foreignKey: 'session_id', as: 'session' });
User.hasMany(Player, { foreignKey: 'user_id', as: 'playerSeats' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Player.hasMany(Answer, { foreignKey: 'player_id', as: 'answers' });
Answer.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });

module.exports = {
  sequelize, Sequelize, DataTypes, User, QuestionSet, GameSession, Player, Question, Choice, Answer,
};
