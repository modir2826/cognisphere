const express = require('express');
const router = express.Router();
const conceptMapController = require('../controllers/conceptMapController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', conceptMapController.getConceptMap);
router.get('/prerequisites/:conceptId', conceptMapController.getPrerequisites);

module.exports = router;
