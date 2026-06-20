const express = require('express');
const router = express.Router();
const { askAi } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/chat', protect, askAi);

module.exports = router;
