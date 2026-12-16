const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const { sequelize, GameSession } = require('../models');
const { forbidden, notFound, conflict } = require('../errors/app-error');
const { toOffset, envelope } = require('../utils/paginate');

async function list(user, query = {}) {
  const { page = 1, limit = 10, search = '', sort = 'created_at', order = 'desc', include } = query;
  const result = await questionSetRepository.list({
    ownerId: user.user_id,
    admin: user.role === 'ADMIN',
    page,
    limit,
    search,
    sort,
    order,
    includeQuestions: include === 'questions',
    ...toOffset({ page, limit }),
  });
  return envelope(result.rows, result.count, { page, limit });
}

async function findManageable(id, user, options = {}) {
  const questionSet = await questionSetRepository.findById(id, options);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `Question set ${id} was not found.`);
  }
  if (questionSet.created_by_user_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('Only the owner or an admin may manage this question set.');
  }
  return questionSet;
}

async function get(id, user) {
  return findManageable(id, user);
}

async function getWithQuestions(id, user) {
  const set = await findManageable(id, user);
  return { ...set.get({ plain: true }), questions: await questionRepository.listBySet(id) };
}

async function create(data, user) {
  return questionSetRepository.create(data, user.user_id);
}

async function update(id, data, user) {
  return sequelize.transaction(async (transaction) => {
    const questionSet = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(questionSet.question_set_id, { transaction });
    return questionSetRepository.update(questionSet, data, { transaction });
  });
}

async function remove(id, user) {
  return sequelize.transaction(async (transaction) => {
    const questionSet = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(questionSet.question_set_id, { transaction });
    await questionSetRepository.remove(questionSet, { transaction });
  });
}

async function assertNotUsed(questionSetId, options = {}) {
  const count = await GameSession.count({ where: { question_set_id: questionSetId }, ...options });
  if (count > 0) throw conflict('QUESTION_SET_FROZEN', 'A question set used by a game can no longer be changed.');
}

async function assertEditable(id, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(set.question_set_id, { transaction });
    return set;
  });
}

async function listQuestions(id, user) {
  await findManageable(id, user);
  return questionRepository.listBySet(id);
}

async function getQuestion(id, questionId, user) {
  await findManageable(id, user);
  const question = await questionRepository.findInSet(id, questionId);
  if (!question) throw notFound('QUESTION_NOT_FOUND', `Question ${questionId} was not found in this set.`);
  return question;
}

async function createQuestion(id, data, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(set.question_set_id, { transaction });
    const position = await questionRepository.nextPosition(id, { transaction });
    const question = await questionRepository.create({
      question_set_id: id,
      prompt: data.prompt,
      time_limit_seconds: data.time_limit_seconds || 20,
      position,
    }, { transaction });
    await questionRepository.createChoices(data.choices.map((choice, index) => ({
      question_id: question.question_id,
      choice_text: choice.choice_text,
      position: index + 1,
      is_correct: choice.is_correct,
    })), { transaction });
    return questionRepository.findInSet(id, question.question_id, { transaction });
  });
}

async function updateQuestion(id, questionId, data, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(set.question_set_id, { transaction });
    const question = await questionRepository.findInSet(id, questionId, { transaction });
    if (!question) throw notFound('QUESTION_NOT_FOUND', `Question ${questionId} was not found in this set.`);
    const updates = {};
    if (data.prompt !== undefined) updates.prompt = data.prompt;
    if (data.time_limit_seconds !== undefined) updates.time_limit_seconds = data.time_limit_seconds;
    await questionRepository.update(question, updates, { transaction });
    if (data.choices !== undefined) {
      await questionRepository.removeChoices(questionId, { transaction });
      await questionRepository.createChoices(data.choices.map((choice, index) => ({
        question_id: questionId,
        choice_text: choice.choice_text,
        position: index + 1,
        is_correct: choice.is_correct,
      })), { transaction });
    }
    return questionRepository.findInSet(id, questionId, { transaction });
  });
}

async function removeQuestion(id, questionId, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(set.question_set_id, { transaction });
    const question = await questionRepository.findInSet(id, questionId, { transaction });
    if (!question) throw notFound('QUESTION_NOT_FOUND', `Question ${questionId} was not found in this set.`);
    await questionRepository.remove(question, { transaction });
  });
}

async function saveCover(id, file, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await findManageable(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    await assertNotUsed(set.question_set_id, { transaction });
    const coverUrl = `/uploads/covers/${file.filename}`;
    return questionSetRepository.update(set, { cover_url: coverUrl }, { transaction });
  });
}

module.exports = {
  list, get, getWithQuestions, create, update, remove, assertEditable,
  listQuestions, getQuestion, createQuestion, updateQuestion, removeQuestion, saveCover,
};
