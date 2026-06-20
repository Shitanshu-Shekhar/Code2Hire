const express = require('express');
const router = express.Router();
const { getResumes, analyzeResume, deleteResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

// All resume routes are protected by JWT session authentication
router.use(protect);

router.route('/')
  .get(getResumes)
  .post(analyzeResume);

router.route('/:id')
  .delete(deleteResume);

module.exports = router;
