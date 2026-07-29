const express = require('express');
const router = express.Router();
const mentorController = require('../controllers/mentorController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/chat', mentorController.chat);
router.get('/suggestions/:userId', mentorController.getSuggestions);

module.exports = router;
