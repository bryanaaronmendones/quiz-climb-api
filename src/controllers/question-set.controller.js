const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');

// Only these fields leave the API; Sequelize internals never go to the client.
function toJson(questionSet) {
  return {
    question_set_id: questionSet.question_set_id,
    created_by_user_id: questionSet.created_by_user_id,
    title: questionSet.title,
    description: questionSet.description,
    is_public: questionSet.is_public,
    created_at: questionSet.created_at,
    updated_at: questionSet.updated_at,
  };
}

async function list(req, res) {
  const questionSets = await questionSetService.list(req.user);
  res.status(200).json(questionSets.map(toJson));
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.get(id, req.user);
  res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const { title, description, is_public: isPublic } = matchedData(req, { locations: ['body'], includeOptionals: true });
  const data = { title, description, is_public: isPublic };
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { title, description, is_public: isPublic } = matchedData(req, { locations: ['body'], includeOptionals: true });
  const data = {};
  if (title !== undefined) data.title = title;
  if (description !== undefined) data.description = description;
  if (isPublic !== undefined) data.is_public = isPublic;
  const questionSet = await questionSetService.update(id, data, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

module.exports = { list, get, create, update, remove, toJson };
