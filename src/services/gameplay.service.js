const { sequelize } = require('../models');
const sessionRepository = require('../repositories/session.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');
const { constraintOf } = require('../errors/db-errors');
const { conflict, forbidden, notFound, badRequest } = require('../errors/app-error');

const BASE_POINTS = 1000;

function pointsFor(question, isCorrect, elapsedMs) {
  const limitMs = Number(question.time_limit_seconds) * 1000;
  if (!isCorrect || limitMs <= 0 || elapsedMs > limitMs) return 0;
  return Math.round(BASE_POINTS * (1 - (elapsedMs / (2 * limitMs))));
}

async function getCurrentQuestion(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'The current question is available only while the game is RUNNING.');
  }
  if (!session.current_position) {
    throw conflict('NO_CURRENT_QUESTION', 'The game does not have a current question.');
  }

  const question = await questionRepository.findAtPosition(session.question_set_id, session.current_position);
  if (!question) throw conflict('NO_CURRENT_QUESTION', 'The game does not have a current question.');
  return question;
}

async function submitAnswer(code, { questionId, choiceId }, user) {
  try {
    return await sequelize.transaction(async (transaction) => {
      const session = await sessionRepository.findByCode(code, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
      if (session.status !== 'RUNNING') {
        throw conflict('GAME_NOT_RUNNING', 'Answers can only be submitted while the game is RUNNING.');
      }

      const player = await playerRepository.findSeat(session.session_id, user.user_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!player) throw forbidden('Join this game before submitting an answer.');

      const question = await questionRepository.findById(questionId, { transaction });
      if (!question
        || question.question_set_id !== session.question_set_id
        || question.position !== session.current_position) {
        throw conflict('NOT_CURRENT_QUESTION', 'Answer the current question for this game.');
      }

      const choice = await questionRepository.findChoice(choiceId, { transaction });
      if (!choice || choice.question_id !== question.question_id) {
        throw badRequest('CHOICE_QUESTION_MISMATCH', 'choice_id must belong to question_id.');
      }

      const answeredAt = new Date();
      const startedAt = session.question_started_at ? new Date(session.question_started_at) : answeredAt;
      const responseTimeMs = Math.max(0, answeredAt.getTime() - startedAt.getTime());
      const isCorrect = Boolean(choice.is_correct);
      const pointsAwarded = pointsFor(question, isCorrect, responseTimeMs);
      const answer = await answerRepository.create({
        player_id: player.player_id,
        question_id: question.question_id,
        choice_id: choice.choice_id,
        is_correct: isCorrect,
        response_time_ms: responseTimeMs,
        points_awarded: pointsAwarded,
        answered_at: answeredAt,
      }, { transaction });

      await playerRepository.incrementScore(player.player_id, pointsAwarded, { transaction });
      const score = Number(player.score) + pointsAwarded;
      const questionCount = await questionRepository.countBySet(session.question_set_id, { transaction });
      const answerCount = await answerRepository.countByPlayerAndSet(
        player.player_id,
        session.question_set_id,
        { transaction }
      );
      const completed = answerCount >= questionCount;
      if (completed) await playerRepository.markFinished(player.player_id, answeredAt, { transaction });

      return {
        answer_id: answer.answer_id,
        question_id: question.question_id,
        choice_id: choice.choice_id,
        is_correct: isCorrect,
        response_time_ms: responseTimeMs,
        points_awarded: pointsAwarded,
        score,
        completed,
      };
    });
  } catch (error) {
    if (constraintOf(error) === 'uq_one_answer') {
      throw conflict('ANSWER_ALREADY_SUBMITTED', 'You have already answered this question.');
    }
    throw error;
  }
}

async function leaderboard(code, limit = 10) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `Game ${code} was not found.`);
  const players = await playerRepository.listBySession(session.session_id, { limit });
  let rank = 0;
  let previousScore = null;
  return players.map((player, index) => {
    const score = Number(player.score);
    if (score !== previousScore) rank = index + 1;
    previousScore = score;
    return {
      rank,
      player_id: player.player_id,
      nickname: player.nickname,
      score,
      completed: player.finished_at !== null,
    };
  });
}

module.exports = { pointsFor, getCurrentQuestion, submitAnswer, leaderboard };
