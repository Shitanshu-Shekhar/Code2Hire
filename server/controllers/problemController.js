const Problem = require('../models/Problem');
const Progress = require('../models/Progress');
const User = require('../models/User');

// @desc    Get all problems (with filters)
// @route   GET /api/problems
// @access  Private
exports.getProblems = async (req, res) => {
  const { sheet, topic, difficulty, search } = req.query;

  if (global.MOCK_MODE) {
    let filtered = [...global.mockDb.problems];

    if (sheet) {
      filtered = filtered.filter((p) => p.sheets && p.sheets.includes(sheet));
    }
    if (topic) {
      filtered = filtered.filter((p) => p.topic === topic);
    }
    if (difficulty) {
      filtered = filtered.filter((p) => p.difficulty === difficulty);
    }
    if (search) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    return res.status(200).json({
      success: true,
      count: filtered.length,
      problems: filtered,
    });
  }

  try {
    let query = {};
    if (sheet) {
      query.sheets = sheet;
    }
    if (topic) {
      query.topic = topic;
    }
    if (difficulty) {
      query.difficulty = difficulty;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const problems = await Problem.find(query);
    res.status(200).json({
      success: true,
      count: problems.length,
      problems,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new problem
// @route   POST /api/problems
// @access  Private
exports.createProblem = async (req, res) => {
  const { title, platform, difficulty, topic, link, sheets } = req.body;

  if (global.MOCK_MODE) {
    const mockProb = {
      _id: `mock-prob-${Date.now()}`,
      title,
      platform,
      difficulty,
      topic,
      link,
      sheets: sheets || [],
    };
    global.mockDb.problems.push(mockProb);
    return res.status(201).json({
      success: true,
      problem: mockProb,
    });
  }

  try {
    const problem = await Problem.create({
      title,
      platform,
      difficulty,
      topic,
      link,
      sheets: sheets || [],
    });

    res.status(201).json({
      success: true,
      problem,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update problem details
// @route   PUT /api/problems/:id
// @access  Private
exports.updateProblem = async (req, res) => {
  if (global.MOCK_MODE) {
    const idx = global.mockDb.problems.findIndex((p) => p._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    global.mockDb.problems[idx] = {
      ...global.mockDb.problems[idx],
      ...req.body,
    };

    return res.status(200).json({
      success: true,
      problem: global.mockDb.problems[idx],
    });
  }

  try {
    let problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    problem = await Problem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      problem,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete problem
// @route   DELETE /api/problems/:id
// @access  Private
exports.deleteProblem = async (req, res) => {
  if (global.MOCK_MODE) {
    global.mockDb.problems = global.mockDb.problems.filter((p) => p._id !== req.params.id);
    global.mockDb.progress = global.mockDb.progress.filter((p) => p.problemId !== req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Problem deleted and related progress cleared',
    });
  }

  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    await problem.deleteOne();
    await Progress.deleteMany({ problemId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Problem deleted and related progress cleared',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user progress (list of solved problems)
// @route   GET /api/progress
// @access  Private
exports.getProgress = async (req, res) => {
  if (global.MOCK_MODE) {
    const userProgress = global.mockDb.progress.filter((p) => p.userId === req.user.id);
    const populated = userProgress.map((prog) => {
      const problem = global.mockDb.problems.find((p) => p._id === prog.problemId);
      return {
        _id: prog._id,
        userId: prog.userId,
        problemId: problem || {
          _id: prog.problemId,
          title: 'Unknown Problem',
          difficulty: 'Easy',
          topic: 'General',
          platform: 'LeetCode',
        },
        completedAt: prog.completedAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: populated.length,
      progress: populated,
    });
  }

  try {
    const progress = await Progress.find({ userId: req.user.id })
      .populate('problemId')
      .sort('-completedAt');

    res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark problem completed
// @route   POST /api/progress/complete
// @access  Private
exports.completeProblem = async (req, res) => {
  const { problemId } = req.body;
  const userId = req.user.id;

  if (!problemId) {
    return res.status(400).json({ success: false, message: 'Please provide problemId' });
  }

  if (global.MOCK_MODE) {
    const problem = global.mockDb.problems.find((p) => p._id === problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const exists = global.mockDb.progress.find((p) => p.userId === userId && p.problemId === problemId);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Problem already completed' });
    }

    const mockProgress = {
      _id: `mock-prog-${Date.now()}`,
      userId,
      problemId,
      completedAt: new Date(),
    };
    global.mockDb.progress.push(mockProgress);

    // Update user streak in mock mode
    const mockUser = global.mockDb.users.find((u) => u._id === userId);
    if (mockUser) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (mockUser.lastProblemSolvedDate) {
        const lastSolved = new Date(mockUser.lastProblemSolvedDate);
        lastSolved.setHours(0, 0, 0, 0);
        const diffDays = Math.floor((today - lastSolved) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          mockUser.streak += 1;
        } else if (diffDays > 1) {
          mockUser.streak = 1;
        }
      } else {
        mockUser.streak = 1;
      }
      mockUser.lastProblemSolvedDate = new Date();
      mockUser.lastActiveDate = new Date();
      if (mockUser.streak > mockUser.longestStreak) {
        mockUser.longestStreak = mockUser.streak;
      }
    }

    return res.status(201).json({
      success: true,
      progress: {
        _id: mockProgress._id,
        userId: mockProgress.userId,
        problemId: problem,
        completedAt: mockProgress.completedAt,
      },
      user: mockUser,
    });
  }

  try {
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    let progress = await Progress.findOne({ userId, problemId });
    if (progress) {
      return res.status(400).json({ success: false, message: 'Problem already completed' });
    }

    progress = await Progress.create({
      userId,
      problemId,
      completedAt: new Date(),
    });

    const user = await User.findById(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (user.lastProblemSolvedDate) {
      const lastSolved = new Date(user.lastProblemSolvedDate);
      lastSolved.setHours(0, 0, 0, 0);
      const diffTime = today - lastSolved;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        const lastActive = new Date(user.lastActiveDate || 0);
        lastActive.setHours(0, 0, 0, 0);
        if (today - lastActive !== 0) {
          user.streak += 1;
          user.lastActiveDate = new Date();
        }
      } else if (diffDays > 1) {
        user.streak = 1;
        user.lastActiveDate = new Date();
      }
    } else {
      user.streak = 1;
      user.lastActiveDate = new Date();
    }

    user.lastProblemSolvedDate = new Date();
    if (user.streak > user.longestStreak) {
      user.longestStreak = user.streak;
    }

    await user.save();

    const populatedProgress = await Progress.findById(progress._id).populate('problemId');

    res.status(201).json({
      success: true,
      progress: populatedProgress,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Undo problem completion
// @route   POST /api/progress/undo
// @access  Private
exports.undoProblem = async (req, res) => {
  const { problemId } = req.body;
  const userId = req.user.id;

  if (!problemId) {
    return res.status(400).json({ success: false, message: 'Please provide problemId' });
  }

  if (global.MOCK_MODE) {
    global.mockDb.progress = global.mockDb.progress.filter(
      (p) => !(p.userId === userId && p.problemId === problemId)
    );
    return res.status(200).json({
      success: true,
      message: 'Problem marked as incomplete',
      problemId,
    });
  }

  try {
    const progress = await Progress.findOne({ userId, problemId });
    if (!progress) {
      return res.status(404).json({ success: false, message: 'Progress record not found' });
    }

    await progress.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Problem marked as incomplete',
      problemId,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
