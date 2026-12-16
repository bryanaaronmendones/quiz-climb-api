const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const objectBody = body().isObject().withMessage('body must be a JSON object');

const title = () => body('title')
  .exists({ values: 'undefined' }).withMessage('title is required')
  .bail()
  .isString().withMessage('title must be text')
  .bail()
  .trim()
  .isLength({ min: 3, max: 100 }).withMessage('title must be 3 to 100 characters long');

const description = () => body('description')
  .optional({ nullable: true })
  .isString().withMessage('description must be text or null')
  .bail()
  .trim()
  .isLength({ max: 2000 }).withMessage('description must be at most 2000 characters long');

const isPublic = () => body('is_public')
  .optional()
  .isBoolean({ strict: true }).withMessage('is_public must be true or false');

const createRules = [objectBody, title(), description(), isPublic()];

const idRule = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number')
  .bail()
  .toInt();

const patchRules = [
  objectBody,
  idRule,
  body().custom((value) => {
    const allowed = ['title', 'description', 'is_public'];
    if (!value || !allowed.some((field) => Object.hasOwn(value, field))) {
      throw new Error('provide at least one of title, description, or is_public');
    }
    return true;
  }),
  body('title').optional().isString().withMessage('title must be text').bail().trim()
    .isLength({ min: 3, max: 100 }).withMessage('title must be 3 to 100 characters long'),
  description(),
  isPublic(),
];

const idRules = [idRule];

const listRules = [
  ...pageRules,
  ...sortRules(['title', 'created_at', 'updated_at']),
  query('search').optional().isString().withMessage('search must be text').trim().isLength({ max: 100 }),
  query('include').optional().isIn(['questions']).withMessage('include must be questions'),
];

const getRules = [idRule,
  query('include').optional().isIn(['questions']).withMessage('include must be questions'),
];

module.exports = { createRules, patchRules, idRules, listRules, getRules };
