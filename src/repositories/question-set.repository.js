const { Op } = require('sequelize');
const { QuestionSet, Question, Choice } = require('../models');

const SORT_COLUMNS = ['title', 'created_at', 'updated_at'];

function list({ ownerId, admin = false, page = 1, limit = 10, search, sort = 'created_at', order = 'desc', includeQuestions = false }) {
  const where = {};
  if (!admin) where.created_by_user_id = ownerId;
  if (search) where[Op.or] = [
    { title: { [Op.iLike]: `%${search}%` } },
    { description: { [Op.iLike]: `%${search}%` } },
  ];
  const includes = includeQuestions ? [{
    model: Question,
    as: 'questions',
    include: [{ model: Choice, as: 'choices', attributes: ['choice_id', 'choice_text', 'position', 'is_correct'] }],
  }] : [];
  return QuestionSet.findAndCountAll({
    where,
    include: includes,
    distinct: true,
    limit,
    offset: (page - 1) * limit,
    order: [[SORT_COLUMNS.includes(sort) ? sort : 'created_at', String(order).toUpperCase()], ['question_set_id', 'DESC']],
  });
}

function findAll() {
  return QuestionSet.findAll({ order: [['created_at', 'DESC'], ['question_set_id', 'DESC']] });
}

function findAllByOwner(userId) {
  return QuestionSet.findAll({ where: { created_by_user_id: userId }, order: [['created_at', 'DESC'], ['question_set_id', 'DESC']] });
}

function findById(id, options = {}) {
  return QuestionSet.findByPk(id, options);
}

function create(data, ownerId) {
  return QuestionSet.create({ ...data, created_by_user_id: ownerId });
}

function update(questionSet, data, options = {}) {
  return questionSet.update(data, options);
}

function remove(questionSet, options = {}) {
  return questionSet.destroy(options);
}

module.exports = { list, findAll, findAllByOwner, findById, create, update, remove };
