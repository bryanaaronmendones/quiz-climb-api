// The single place that maps URLs to route files.
const { Router } = require('express');
const currentUser = require('../middlewares/current-user');

const router = Router();

// Hub Contract endpoints
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', require('./results.routes'));

// Hub endpoints stay public. All account routes below use the Week 12 JWT identity.
router.use(currentUser);
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/question-sets', require('./question-set.routes'));
router.use('/sessions', require('./session.routes'));

module.exports = router;
