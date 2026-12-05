const { body } = require('express-validator');

const schoolId = () => body('school_id')
  .exists({ values: 'undefined' }).withMessage('school_id is required')
  .bail()
  .isString().withMessage('school_id must be text')
  .bail()
  .trim()
  .matches(/^2099-\d{4}$/).withMessage('school_id must use the 2099-NNNN format');

const password = () => body('password')
  .exists({ values: 'undefined' }).withMessage('password is required')
  .bail()
  .isString().withMessage('password must be text')
  .bail()
  .isLength({ min: 8, max: 72 }).withMessage('password must be 8 to 72 characters long')
  .bail()
  .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
  .withMessage('password must use no more than 72 UTF-8 bytes');

const registerRules = [
  schoolId(),
  body('full_name')
    .exists({ values: 'undefined' }).withMessage('full_name is required')
    .bail()
    .isString().withMessage('full_name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 }).withMessage('full_name must be 2 to 120 characters long'),
  body('email')
    .exists({ values: 'undefined' }).withMessage('email is required')
    .bail()
    .isString().withMessage('email must be text')
    .bail()
    .trim()
    .isEmail().withMessage('email must be a valid email address')
    .normalizeEmail(),
  password()
    .matches(/[A-Za-z]/).withMessage('password must contain a letter')
    .matches(/[0-9]/).withMessage('password must contain a number'),
];

const loginRules = [schoolId(), password()];

module.exports = { registerRules, loginRules };
