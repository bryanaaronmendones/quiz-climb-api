const { Answer, Question } = require('../models');

function create(data, options = {}) {
  return Answer.create(data, options);
}

function countByPlayerAndSet(playerId, questionSetId, options = {}) {
  return Answer.count({
    where: { player_id: playerId },
    include: [{
      model: Question,
      as: 'question',
      attributes: [],
      where: { question_set_id: questionSetId },
      required: true,
    }],
    ...options,
  });
}

module.exports = { create, countByPlayerAndSet };
