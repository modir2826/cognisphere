const express = require('express');
const router = express.Router();
const revisionController = require('../controllers/revisionController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/queue/:userId', revisionController.getQueue);
router.post('/complete', revisionController.completeReview);
router.get('/forecast/:userId', revisionController.getForecast);

module.exports = router;
