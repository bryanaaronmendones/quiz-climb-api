// Map real Week 10 PostgreSQL constraint names to stable API errors.
module.exports = {
  uq_users_school_id: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'That school ID is already registered.',
  },
  uq_users_email: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'That email address is already registered.',
  },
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
  uq_one_answer: {
    status: 409,
    code: 'ANSWER_ALREADY_SUBMITTED',
    message: 'You have already answered this question.',
  },
};
