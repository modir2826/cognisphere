const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/start', sessionController.startSession);
router.post('/log', sessionController.logBehavior);
router.post('/end', sessionController.endSession);
router.get('/history/:userId', sessionController.getHistory);
router.get('/:sessionId/replay', sessionController.getReplay);

module.exports = router;
