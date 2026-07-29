const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/start', quizController.startQuiz);
router.post('/submit', quizController.submitQuiz);
router.get('/warmup', quizController.getWarmup);
router.post('/warmup/submit', quizController.submitWarmup);

module.exports = router;
