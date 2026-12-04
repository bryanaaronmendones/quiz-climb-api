const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/question-set.validator');
const controller = require('../controllers/question-set.controller');
const questionRules = require('../validators/question.validator');
const uploadCover = require('../middlewares/upload-cover');
const questionSetService = require('../services/question-set.service');

const router = Router();
const hostOrAdmin = requireUser('HOST', 'ADMIN');

router.get('/', hostOrAdmin, rules.listRules, validate, controller.list);
router.post('/', hostOrAdmin, rules.createRules, validate, controller.create);
router.get('/:id/questions/:questionId', hostOrAdmin, questionRules.questionIdRules, validate, controller.getQuestion);
router.get('/:id/questions', hostOrAdmin, questionRules.setIdRules, validate, controller.listQuestions);
router.post('/:id/questions', hostOrAdmin, questionRules.createRules, validate, controller.createQuestion);
router.patch('/:id/questions/:questionId', hostOrAdmin, questionRules.updateRules, validate, controller.updateQuestion);
router.delete('/:id/questions/:questionId', hostOrAdmin, questionRules.questionIdRules, validate, controller.removeQuestion);
router.put('/:id/cover', hostOrAdmin, rules.idRules, validate, async (req, res, next) => {
  try {
    await questionSetService.assertEditable(Number(req.params.id), req.user);
    next();
  } catch (error) { next(error); }
}, uploadCover, controller.uploadCover);
router.get('/:id', hostOrAdmin, rules.getRules, validate, controller.get);
router.patch('/:id', hostOrAdmin, rules.patchRules, validate, controller.update);
router.delete('/:id', hostOrAdmin, rules.idRules, validate, controller.remove);

module.exports = router;
