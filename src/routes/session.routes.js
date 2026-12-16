const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/session.validator');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const gameplayController = require('../controllers/gameplay.controller');

const router = Router();
const hostOrAdmin = requireUser('HOST', 'ADMIN');

router.post('/', hostOrAdmin, rules.createRules, validate, sessionController.create);
router.get('/:code/question', rules.codeRules, validate, gameplayController.getQuestion);
router.post('/:code/answers', requireUser(), rules.answerRules, validate, gameplayController.submitAnswer);
router.get('/:code/leaderboard', rules.codeRules, rules.leaderboardRules, validate, gameplayController.leaderboard);
router.get('/:code/players', rules.codeRules, validate, playerController.list);
router.post('/:code/players', requireUser(), rules.joinRules, validate, playerController.join);
router.get('/:code', rules.codeRules, validate, sessionController.get);
router.patch('/:code', hostOrAdmin, rules.statusRules, validate, sessionController.changeStatus);

module.exports = router;
