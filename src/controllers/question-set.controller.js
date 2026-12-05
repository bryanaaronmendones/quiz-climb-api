const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');

// Only these fields leave the API; Sequelize internals never go to the client.
function toJson(questionSet) {
  const json = {
    question_set_id: questionSet.question_set_id,
    created_by_user_id: questionSet.created_by_user_id,
    title: questionSet.title,
    description: questionSet.description,
    is_public: questionSet.is_public,
    cover_url: questionSet.cover_url || null,
    created_at: questionSet.created_at,
    updated_at: questionSet.updated_at,
  };
  if (questionSet.questions) json.questions = questionSet.questions.map(questionToJson);
  return json;
}

function questionToJson(question) {
  return {
    question_id: question.question_id,
    prompt: question.prompt,
    position: question.position,
    time_limit_seconds: question.time_limit_seconds,
    created_at: question.created_at,
    choices: (question.choices || []).map((choice) => ({
      choice_id: choice.choice_id,
      choice_text: choice.choice_text,
      position: choice.position,
      is_correct: choice.is_correct,
    })),
  };
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'], includeOptionals: true });
  const result = await questionSetService.list(req.user, query);
  res.status(200).json({ ...result, data: result.data.map(toJson) });
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = req.query.include === 'questions'
    ? await questionSetService.getWithQuestions(id, req.user)
    : await questionSetService.get(id, req.user);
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

async function listQuestions(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questions = await questionSetService.listQuestions(id, req.user);
  res.status(200).json(questions.map(questionToJson));
}

async function getQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  res.status(200).json(questionToJson(await questionSetService.getQuestion(id, questionId, req.user)));
}

async function createQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'], includeOptionals: true });
  res.status(201).json(questionToJson(await questionSetService.createQuestion(id, data, req.user)));
}

async function updateQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'], includeOptionals: true });
  res.status(200).json(questionToJson(await questionSetService.updateQuestion(id, questionId, data, req.user)));
}

async function removeQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionSetService.removeQuestion(id, questionId, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.saveCover(id, req.file, req.user);
  res.status(200).json(toJson(questionSet));
}

module.exports = {
  list, get, create, update, remove, listQuestions, getQuestion,
  createQuestion, updateQuestion, removeQuestion, uploadCover, toJson, questionToJson,
};
