const { matchedData } = require('express-validator');
const gameplayService = require('../services/gameplay.service');

async function getQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const question = await gameplayService.getCurrentQuestion(code);
  res.status(200).json({
    question_id: question.question_id,
    position: question.position,
    prompt: question.prompt,
    time_limit_seconds: question.time_limit_seconds,
    choices: question.choices.map((choice) => ({
      choice_id: choice.choice_id,
      choice_text: choice.choice_text,
      position: choice.position,
    })),
  });
}

async function submitAnswer(req, res) {
  const { code, question_id: questionId, choice_id: choiceId } = matchedData(req, {
    locations: ['params', 'body'],
  });
  const result = await gameplayService.submitAnswer(code, { questionId, choiceId }, req.user);
  res.status(201).json(result);
}

async function leaderboard(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { limit = 10 } = matchedData(req, { locations: ['query'] });
  res.status(200).json(await gameplayService.leaderboard(code, limit));
}

module.exports = { getQuestion, submitAnswer, leaderboard };
