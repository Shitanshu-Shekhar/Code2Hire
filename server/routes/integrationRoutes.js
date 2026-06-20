const express = require('express');
const router = express.Router();
const {
  getLeetCodeStats,
  getGitHubProfile,
} = require('../controllers/integrationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/leetcode/:username', getLeetCodeStats);
router.get('/github/:username', getGitHubProfile);

module.exports = router;
