const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

function toJson(session) {
  return {
    code: session.join_code.trim(),
    question_set_id: session.question_set_id,
    status: session.status,
    current_position: session.current_position,
    created_at: session.created_at,
    started_at: session.started_at,
    ended_at: session.ended_at,
  };
}

async function create(req, res) {
  const { question_set_id: questionSetId } = matchedData(req, { locations: ['body'] });
  const session = await sessionService.create(questionSetId, req.user);
  res.status(201).json(toJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.get(code, req.user);
  res.status(200).json(toJson(session));
}

async function changeStatus(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { status, current_position: currentPosition } = matchedData(req, { locations: ['body'] });
  const session = await sessionService.changeStatus(code, { status, currentPosition }, req.user);
  res.status(200).json(toJson(session));
}

module.exports = { create, get, changeStatus, toJson };
