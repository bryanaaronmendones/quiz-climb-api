const { randomInt } = require('crypto');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const sessionRepository = require('../repositories/session.repository');
const { sequelize } = require('../models');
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
  return sequelize.transaction(async (transaction) => {
    const questionSet = await questionSetRepository.findById(questionSetId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!questionSet) {
      throw notFound('QUESTION_SET_NOT_FOUND', `Question set ${questionSetId} was not found.`);
    }

    const mayUseQuestionSet = questionSet.created_by_user_id === user.user_id
      || questionSet.is_public
      || user.role === 'ADMIN';
    if (!mayUseQuestionSet) throw forbidden('This question set belongs to another host.');

    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt += 1) {
      try {
        return await sessionRepository.create({
          question_set_id: questionSet.question_set_id,
          host_user_id: user.user_id,
          join_code: newJoinCode(),
          status: 'WAITING',
        }, { transaction });
      } catch (error) {
        if (constraintOf(error) !== 'uq_game_sessions_join_code') throw error;
      }
    }

    throw conflict('SESSION_CODE_UNAVAILABLE', 'Could not create a unique game code. Please try again.');
  });
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
  return session;
}

function get(code) {
  return findOrFail(code);
}

async function changeStatus(code, { status, currentPosition }, user) {
  return sequelize.transaction(async (transaction) => {
    const session = await sessionRepository.findByCode(code, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
    if (session.host_user_id !== user.user_id && user.role !== 'ADMIN') {
      throw forbidden('This game belongs to another host.');
    }

    const now = new Date();
    const changes = {};
    if (status !== undefined) {
      if (!NEXT_STATUS[session.status] || !NEXT_STATUS[session.status].includes(status)) {
        throw conflict('INVALID_STATUS_CHANGE', `A ${session.status} game cannot become ${status}.`);
      }
      changes.status = status;
      if (status === 'RUNNING') {
        const questionCount = await questionRepository.countBySet(session.question_set_id, { transaction });
        if (questionCount === 0) {
          throw conflict('NO_QUESTIONS', 'Add at least one question before starting this game.');
        }
        changes.started_at = now;
        changes.current_position = 1;
        changes.question_started_at = now;
      }
      if (status === 'CLOSED') changes.ended_at = now;
    }

    if (currentPosition !== undefined) {
      const effectiveStatus = changes.status || session.status;
      if (effectiveStatus !== 'RUNNING') {
        throw conflict('GAME_NOT_RUNNING', 'Questions can only advance while the game is RUNNING.');
      }
      if (changes.status === 'RUNNING') {
        if (currentPosition !== 1) {
          throw conflict('NOT_NEXT_QUESTION', 'Starting a game always selects question 1.');
        }
      } else {
        const priorPosition = changes.current_position ?? session.current_position;
        if (priorPosition == null) {
          if (currentPosition !== 1) {
            throw conflict('NOT_NEXT_QUESTION', 'The first question must be position 1.');
          }
          changes.current_position = 1;
          changes.question_started_at = now;
        } else {
          const questionCount = await questionRepository.countBySet(session.question_set_id, { transaction });
          if (currentPosition > questionCount) {
            throw conflict('NO_MORE_QUESTIONS', 'There are no more questions in this game.');
          }
          if (currentPosition !== priorPosition + 1) {
            throw conflict('NOT_NEXT_QUESTION', 'Only the next question can be selected.');
          }
          changes.current_position = currentPosition;
          changes.question_started_at = now;
        }
      }
    }

    return sessionRepository.update(session, changes, { transaction });
  });
}

module.exports = { create, findOrFail, get, changeStatus };
