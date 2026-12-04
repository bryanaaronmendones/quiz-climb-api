const { body, param, query } = require('express-validator');

const objectBody = body().isObject().withMessage('body must be a JSON object');

const codeRule = () => param('code')
  .matches(/^[1-9][0-9]{5}$/).withMessage('code must be a six-digit game code');

const createRules = [
  objectBody,
  body('question_set_id')
    .exists({ values: 'undefined' }).withMessage('question_set_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('question_set_id must be a positive whole number')
    .bail()
    .toInt(),
];

const codeRules = [codeRule()];

const statusRules = [
  codeRule(),
  objectBody,
  body('status')
    .optional({ values: 'undefined' })
    .isIn(['RUNNING', 'CLOSED']).withMessage('status must be RUNNING or CLOSED'),
  body('current_position')
    .optional({ values: 'undefined' })
    .isInt({ min: 1 }).withMessage('current_position must be a positive whole number')
    .bail()
    .toInt(),
  body().custom((value) => {
    const keys = Object.keys(value || {});
    if (!keys.some((key) => ['status', 'current_position'].includes(key))) {
      throw new Error('status or current_position is required');
    }
    if (keys.some((key) => !['status', 'current_position'].includes(key))) {
      throw new Error('only status and current_position are allowed');
    }
    return true;
  }),
];

const answerRules = [
  codeRule(),
  objectBody,
  body('question_id')
    .exists({ values: 'undefined' }).withMessage('question_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('question_id must be a positive whole number')
    .bail()
    .toInt(),
  body('choice_id')
    .exists({ values: 'undefined' }).withMessage('choice_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('choice_id must be a positive whole number')
    .bail()
    .toInt(),
  body().custom((value) => {
    if (Object.keys(value || {}).some((key) => !['question_id', 'choice_id'].includes(key))) {
      throw new Error('only question_id and choice_id are allowed');
    }
    return true;
  }),
];

const leaderboardRules = [
  query('limit').optional().isInt({ min: 1, max: 100 })
    .withMessage('limit must be a whole number from 1 to 100').toInt(),
];

const joinRules = [
  codeRule(),
  objectBody,
  body('nickname')
    .exists({ values: 'undefined' }).withMessage('nickname is required')
    .bail()
    .isString().withMessage('nickname must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long'),
];

module.exports = { createRules, codeRules, statusRules, joinRules, answerRules, leaderboardRules };
