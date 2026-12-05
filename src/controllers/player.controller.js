const { matchedData } = require('express-validator');
const playerService = require('../services/player.service');

function playerToJson(player) {
  return {
    player_id: player.player_id,
    nickname: player.nickname,
    score: player.score,
    highest_stage_reached: player.highest_stage_reached,
    joined_at: player.joined_at,
    finished_at: player.finished_at,
  };
}

async function join(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { nickname } = matchedData(req, { locations: ['body'] });
  const { session, player, created } = await playerService.join(code, nickname, req.user);
  res.status(created ? 201 : 200).json({
    ...playerToJson(player),
    rejoined: !created,
    session: {
      code: session.join_code.trim(),
      question_set_id: session.question_set_id,
      status: session.status,
    },
  });
}

async function list(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const players = await playerService.list(code);
  res.status(200).json(players.map(playerToJson));
}

module.exports = { join, list, playerToJson };
