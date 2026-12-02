const { QuestionSet } = require('../models');

function findAll() {
  return QuestionSet.findAll({ order: [['created_at', 'DESC'], ['question_set_id', 'DESC']] });
}

function findAllByOwner(userId) {
  return QuestionSet.findAll({
    where: { created_by_user_id: userId },
    order: [['created_at', 'DESC'], ['question_set_id', 'DESC']],
  });
}

function findById(id) {
  return QuestionSet.findByPk(id);
}

function create(data, ownerId) {
  return QuestionSet.create({ ...data, created_by_user_id: ownerId });
}

function update(questionSet, data) {
  return questionSet.update(data);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAll, findAllByOwner, findById, create, update, remove };
