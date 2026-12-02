const questionSetRepository = require('../repositories/question-set.repository');
const { forbidden, notFound } = require('../errors/app-error');

async function list(user) {
  if (user.role === 'ADMIN') return questionSetRepository.findAll();
  return questionSetRepository.findAllByOwner(user.user_id);
}

async function findManageable(id, user) {
  const questionSet = await questionSetRepository.findById(id);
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

async function create(data, user) {
  return questionSetRepository.create(data, user.user_id);
}

async function update(id, data, user) {
  const questionSet = await findManageable(id, user);
  return questionSetRepository.update(questionSet, data);
}

async function remove(id, user) {
  const questionSet = await findManageable(id, user);
  await questionSetRepository.remove(questionSet);
}

module.exports = { list, get, create, update, remove };
