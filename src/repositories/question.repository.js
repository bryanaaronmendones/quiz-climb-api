const { Question, Choice } = require('../models');

function countBySet(questionSetId, options = {}) {
  return Question.count({ where: { question_set_id: questionSetId }, ...options });
}

function findById(questionId, options = {}) {
  return Question.findByPk(questionId, options);
}

async function findAtPosition(questionSetId, position, options = {}) {
  const question = await Question.findOne({
    where: { question_set_id: questionSetId, position },
    ...options,
  });
  if (!question) return null;
  const choices = await Choice.findAll({
    where: { question_id: question.question_id },
    attributes: ['choice_id', 'choice_text', 'position'],
    order: [['position', 'ASC']],
    ...options,
  });
  return { ...question.get({ plain: true }), choices };
}

function findChoice(choiceId, options = {}) {
  return Choice.findByPk(choiceId, options);
}

module.exports = { countBySet, findById, findAtPosition, findChoice };
