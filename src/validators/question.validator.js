const { body, param } = require('express-validator');

const setId = param('id').isInt({ min: 1 }).withMessage('id must be a positive whole number').bail().toInt();
const questionId = param('questionId').isInt({ min: 1 }).withMessage('questionId must be a positive whole number').bail().toInt();
const objectBody = body().isObject().withMessage('body must be a JSON object');

const choices = () => body('choices')
  .exists().withMessage('choices is required')
  .bail().isArray({ min: 2, max: 6 }).withMessage('choices must contain 2 to 6 options')
  .bail().custom((items) => {
    if (items.filter((item) => item && item.is_correct === true).length !== 1) {
      throw new Error('exactly one choice must be correct');
    }
    return true;
  });

const choiceFields = [
  body('choices.*.choice_text').exists().withMessage('choice_text is required')
    .bail().isString().withMessage('choice_text must be text').bail().trim()
    .isLength({ min: 1, max: 500 }).withMessage('choice_text must be 1 to 500 characters'),
  body('choices.*.is_correct').exists().withMessage('is_correct is required')
    .bail().isBoolean({ strict: true }).withMessage('is_correct must be true or false'),
];

const allowedFields = (allowed) => body().custom((value) => {
  const extra = Object.keys(value || {}).filter((key) => !allowed.includes(key));
  if (extra.length) throw new Error(`unknown field: ${extra[0]}`);
  return true;
});

const createRules = [
  setId,
  objectBody,
  allowedFields(['prompt', 'time_limit_seconds', 'choices']),
  body('prompt').exists().withMessage('prompt is required').bail().isString().withMessage('prompt must be text')
    .bail().trim().isLength({ min: 1, max: 2000 }).withMessage('prompt must be 1 to 2000 characters'),
  body('time_limit_seconds').optional().isInt({ min: 1, max: 600 }).withMessage('time_limit_seconds must be from 1 to 600').toInt(),
  choices(),
  ...choiceFields,
];

const updateRules = [
  setId,
  questionId,
  objectBody,
  allowedFields(['prompt', 'time_limit_seconds', 'choices']),
  body().custom((value) => {
    if (!['prompt', 'time_limit_seconds', 'choices'].some((field) => Object.hasOwn(value || {}, field))) {
      throw new Error('provide prompt, time_limit_seconds, or choices');
    }
    return true;
  }),
  body('prompt').optional().isString().withMessage('prompt must be text').bail().trim()
    .isLength({ min: 1, max: 2000 }).withMessage('prompt must be 1 to 2000 characters'),
  body('time_limit_seconds').optional().isInt({ min: 1, max: 600 }).withMessage('time_limit_seconds must be from 1 to 600').toInt(),
  body('choices').optional().isArray({ min: 2, max: 6 }).withMessage('choices must contain 2 to 6 options')
    .bail().custom((items) => {
      if (items.filter((item) => item && item.is_correct === true).length !== 1) {
        throw new Error('exactly one choice must be correct');
      }
      return true;
    }),
  body('choices.*.choice_text').if(body('choices').exists()).exists().withMessage('choice_text is required')
    .bail().isString().withMessage('choice_text must be text').bail().trim()
    .isLength({ min: 1, max: 500 }).withMessage('choice_text must be 1 to 500 characters'),
  body('choices.*.is_correct').if(body('choices').exists()).exists().withMessage('is_correct is required')
    .bail().isBoolean({ strict: true }).withMessage('is_correct must be true or false'),
];

const setIdRules = [setId];
const questionIdRules = [setId, questionId];

module.exports = { createRules, updateRules, setIdRules, questionIdRules };
