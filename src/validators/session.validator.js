const { body, param } = require('express-validator');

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
    .exists({ values: 'undefined' }).withMessage('status is required')
    .bail()
    .isIn(['RUNNING', 'CLOSED']).withMessage('status must be RUNNING or CLOSED'),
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

module.exports = { createRules, codeRules, statusRules, joinRules };
