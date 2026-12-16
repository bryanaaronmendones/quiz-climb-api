const { body, param } = require('express-validator');

const idRules = [
  param('id')
    .isInt({ min: 1 }).withMessage('id must be a positive whole number')
    .toInt(),
];

const roleRules = [
  ...idRules,
  body('role')
    .exists({ values: 'undefined' }).withMessage('role is required')
    .bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST or ADMIN'),
];

module.exports = { idRules, roleRules };
