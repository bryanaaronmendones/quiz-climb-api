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

function listBySet(questionSetId, options = {}) {
  return Question.findAll({
    where: { question_set_id: questionSetId },
    include: [{ model: Choice, as: 'choices', attributes: ['choice_id', 'choice_text', 'position', 'is_correct'] }],
    order: [['position', 'ASC'], [{ model: Choice, as: 'choices' }, 'position', 'ASC']],
    ...options,
  });
}

function findInSet(questionSetId, questionId, options = {}) {
  return Question.findOne({
    where: { question_set_id: questionSetId, question_id: questionId },
    include: [{ model: Choice, as: 'choices', attributes: ['choice_id', 'choice_text', 'position', 'is_correct'] }],
    order: [[{ model: Choice, as: 'choices' }, 'position', 'ASC']],
    ...options,
  });
}

async function nextPosition(questionSetId, options = {}) {
  const max = await Question.max('position', { where: { question_set_id: questionSetId }, ...options });
  return Number(max || 0) + 1;
}

function create(data, options = {}) { return Question.create(data, options); }
function update(question, data, options = {}) { return question.update(data, options); }
function remove(question, options = {}) { return question.destroy(options); }
function createChoices(rows, options = {}) { return Choice.bulkCreate(rows, options); }
function removeChoices(questionId, options = {}) { return Choice.destroy({ where: { question_id: questionId }, ...options }); }

module.exports = {
  countBySet, findById, findAtPosition, findChoice, listBySet, findInSet,
  nextPosition, create, update, remove, createChoices, removeChoices,
};
