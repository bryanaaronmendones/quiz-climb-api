// Map real Week 10 PostgreSQL constraint names to stable API errors.
module.exports = {
  fk_game_sessions_question_set: {
    status: 409,
    code: 'QUESTION_SET_IN_USE',
    message: 'This question set is used by a game and cannot be deleted.',
  },
  uq_player_nickname: {
    status: 409,
    code: 'NICKNAME_TAKEN',
    message: 'That nickname is already used in this game.',
  },
};
