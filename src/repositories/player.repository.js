const { Op } = require('sequelize');
const { GameSession, Player } = require('../models');

// One account has at most one seat in a given game. This is the rejoin lookup.
function findSeat(sessionId, userId, options = {}) {
  return Player.findOne({ where: { session_id: sessionId, user_id: userId }, ...options });
}

// Enforce QuizClimb's one-game-at-a-time rule for a new seat. A seat in the
// current session is excluded; only another RUNNING session causes a conflict.
function findSeatInAnotherRunningSession(userId, sessionId) {
  return Player.findOne({
    where: { user_id: userId },
    include: [{
      model: GameSession,
      as: 'session',
      attributes: ['session_id', 'join_code', 'status'],
      where: { status: 'RUNNING', session_id: { [Op.ne]: sessionId } },
      required: true,
    }],
  });
}

function countBySession(sessionId) {
  return Player.count({ where: { session_id: sessionId } });
}

function create(data) {
  return Player.create(data);
}

// Only game-facing seat data is selected; account IDs and personal details are
// not needed by the player-list response.
function listBySession(sessionId, options = {}) {
  return Player.findAll({
    where: { session_id: sessionId },
    attributes: ['player_id', 'nickname', 'score', 'highest_stage_reached', 'joined_at', 'finished_at'],
    order: [['score', 'DESC'], ['joined_at', 'ASC']],
    ...options,
  });
}

function incrementScore(playerId, points, options = {}) {
  return Player.increment('score', { by: points, where: { player_id: playerId }, ...options });
}

function markFinished(playerId, finishedAt, options = {}) {
  return Player.update({ finished_at: finishedAt }, { where: { player_id: playerId }, ...options });
}

module.exports = {
  findSeat,
  findSeatInAnotherRunningSession,
  countBySession,
  create,
  listBySession,
  incrementScore,
  markFinished,
};
