const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/question-set.validator');
const controller = require('../controllers/question-set.controller');

const router = Router();
const hostOrAdmin = requireUser('HOST', 'ADMIN');

router.get('/', hostOrAdmin, controller.list);
router.post('/', hostOrAdmin, rules.createRules, validate, controller.create);
router.get('/:id', hostOrAdmin, rules.idRules, validate, controller.get);
router.patch('/:id', hostOrAdmin, rules.patchRules, validate, controller.update);
router.delete('/:id', hostOrAdmin, rules.idRules, validate, controller.remove);

module.exports = router;
