const express = require('express');
const router = express.Router();
const {
  getProblems,
  createProblem,
  updateProblem,
  deleteProblem,
  getProgress,
  completeProblem,
  undoProblem,
} = require('../controllers/problemController');
const { protect } = require('../middleware/auth');

// All problem routes are protected
router.use(protect);

router.route('/')
  .get(getProblems)
  .post(createProblem);

router.route('/:id')
  .put(updateProblem)
  .delete(deleteProblem);

router.get('/user/progress', getProgress); // Get user's completed problems list
router.post('/progress/complete', completeProblem);
router.post('/progress/undo', undoProblem);

module.exports = router;
