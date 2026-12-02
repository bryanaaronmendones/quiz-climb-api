const { randomInt } = require('crypto');
const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/session.repository');
const { constraintOf } = require('../errors/db-errors');
const { forbidden, notFound, conflict } = require('../errors/app-error');

const NEXT_STATUS = {
  WAITING: ['RUNNING', 'CLOSED'],
  RUNNING: ['CLOSED'],
  CLOSED: [],
};

const CODE_ATTEMPTS = 5;

function newJoinCode() {
  return String(randomInt(100000, 1000000));
}

async function create(questionSetId, user) {
  const questionSet = await questionSetRepository.findById(questionSetId);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `Question set ${questionSetId} was not found.`);
  }

  const mayUseQuestionSet = questionSet.created_by_user_id === user.user_id
    || questionSet.is_public
    || user.role === 'ADMIN';
  if (!mayUseQuestionSet) {
    throw forbidden('This question set belongs to another host.');
  }

  for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt += 1) {
    try {
      return await sessionRepository.create({
        question_set_id: questionSet.question_set_id,
        host_user_id: user.user_id,
        join_code: newJoinCode(),
        status: 'WAITING',
      });
    } catch (error) {
      if (constraintOf(error) !== 'uq_game_sessions_join_code') throw error;
    }
  }

  throw conflict('SESSION_CODE_UNAVAILABLE', 'Could not create a unique game code. Please try again.');
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
  return session;
}

function get(code) {
  return findOrFail(code);
}

async function changeStatus(code, status, user) {
  const session = await findOrFail(code);
  if (session.host_user_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This game belongs to another host.');
  }

  if (!NEXT_STATUS[session.status] || !NEXT_STATUS[session.status].includes(status)) {
    throw conflict('INVALID_STATUS_CHANGE', `A ${session.status} game cannot become ${status}.`);
  }

  const changes = { status };
  if (status === 'RUNNING') changes.started_at = new Date();
  if (status === 'CLOSED') changes.ended_at = new Date();
  return sessionRepository.update(session, changes);
}

module.exports = { create, findOrFail, get, changeStatus };
