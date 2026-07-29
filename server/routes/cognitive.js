const express = require('express');
const router = express.Router();
const cognitiveController = require('../controllers/cognitiveController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/predict', cognitiveController.predict);
router.post('/predict-batch', cognitiveController.predictBatch);
router.get('/profile/:userId', cognitiveController.getProfile);
router.get('/fingerprint/:userId', cognitiveController.getFingerprint);
router.get('/percentile/:userId', cognitiveController.getPercentile);

module.exports = router;
