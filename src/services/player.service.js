const playerRepository = require('../repositories/player.repository');
const sessionService = require('./session.service');
const { constraintOf } = require('../errors/db-errors');
const { conflict } = require('../errors/app-error');

async function join(code, nickname, user) {
  const session = await sessionService.findOrFail(code);

  // Rejoining the same game returns the original seat and score, even after it
  // starts. Check this before the rules for creating a new seat.
  const existingSeat = await playerRepository.findSeat(session.session_id, user.user_id);
  if (existingSeat) return { session, player: existingSeat, created: false };

  if (session.status === 'CLOSED') {
    throw conflict('SESSION_CLOSED', 'This game has ended.');
  }
  if (session.status !== 'WAITING') {
    throw conflict('SESSION_NOT_JOINABLE', 'This game has already started.');
  }

  const otherRunningSeat = await playerRepository.findSeatInAnotherRunningSession(
    user.user_id,
    session.session_id
  );
  if (otherRunningSeat) {
    throw conflict('ALREADY_IN_GAME', 'You are already playing another game.');
  }

  try {
    const player = await playerRepository.create({
      session_id: session.session_id,
      user_id: user.user_id,
      nickname,
    });
    return { session, player, created: true };
  } catch (error) {
    // Two simultaneous join requests from the same account can race. The
    // database's unique seat rule picks one; return that seat for the other.
    if (constraintOf(error) === 'uq_one_seat') {
      const racedSeat = await playerRepository.findSeat(session.session_id, user.user_id);
      if (racedSeat) return { session, player: racedSeat, created: false };
    }
    throw error;
  }
}

async function list(code) {
  const session = await sessionService.findOrFail(code);
  return playerRepository.listBySession(session.session_id);
}

module.exports = { join, list };
