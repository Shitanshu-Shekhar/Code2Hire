const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Progress = require('../models/Progress');
const Note = require('../models/Note');
const sendEmail = require('../utils/email');

// Helper to sign JWT
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'code2hire_jwt_secret_key_123', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Streak updating helper for MongoDB mode
const updateLoginStreak = async (user) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!user.lastActiveDate) {
    user.streak = 1;
    user.lastActiveDate = new Date();
  } else {
    const lastActive = new Date(user.lastActiveDate);
    lastActive.setHours(0, 0, 0, 0);
    const diffTime = today - lastActive;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      user.streak += 1;
      user.lastActiveDate = new Date();
    } else if (diffDays > 1) {
      user.streak = 1;
      user.lastActiveDate = new Date();
    }
  }

  if (user.streak > user.longestStreak) {
    user.longestStreak = user.streak;
  }

  await user.save();
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  const { name, email, password, college, github, linkedin, leetcodeUsername, githubUsername } = req.body;

  if (global.MOCK_MODE) {
    const userExists = global.mockDb.users.find((u) => u.email === email.toLowerCase());
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const mockUser = {
      _id: `mock-user-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      password,
      college: college || '',
      github: github || '',
      linkedin: linkedin || '',
      leetcodeUsername: leetcodeUsername || '',
      githubUsername: githubUsername || '',
      streak: 1,
      longestStreak: 1,
      lastActiveDate: new Date(),
      lastProblemSolvedDate: null,
      dailyGoal: 3,
      createdAt: new Date(),
    };

    global.mockDb.users.push(mockUser);
    const token = signToken(mockUser._id);
    const { password: pw, ...userResponse } = mockUser;

    return res.status(201).json({
      success: true,
      token,
      user: { id: mockUser._id, ...userResponse },
    });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      college: college || '',
      github: github || '',
      linkedin: linkedin || '',
      leetcodeUsername: leetcodeUsername || '',
      githubUsername: githubUsername || '',
      streak: 1,
      lastActiveDate: new Date(),
    });

    sendEmail({
      email: user.email,
      subject: 'Welcome to Code2Hire!',
      message: `Hi ${user.name},\n\nWelcome to Code2Hire! Your portal is set up.`,
      html: `<div style="font-family: Arial; padding: 20px;"><h2>Welcome, ${user.name}!</h2><p>Start tracking your DSA preparation and win streaks!</p></div>`
    }).catch(err => console.error('Failed to send email:', err.message));

    const token = signToken(user._id);
    const userResponse = await User.findById(user._id).select('-password');

    res.status(201).json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find(
      (u) => u.email === email.toLowerCase() && u.password === password
    );
    if (!mockUser) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Update streak in mock mode
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActive = new Date(mockUser.lastActiveDate);
    lastActive.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      mockUser.streak += 1;
    } else if (diffDays > 1) {
      mockUser.streak = 1;
    }
    mockUser.lastActiveDate = new Date();
    if (mockUser.streak > mockUser.longestStreak) {
      mockUser.longestStreak = mockUser.streak;
    }

    const token = signToken(mockUser._id);
    const { password: pw, ...userResponse } = mockUser;

    return res.status(200).json({
      success: true,
      token,
      user: { id: mockUser._id, ...userResponse },
    });
  }

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    await updateLoginStreak(user);
    const token = signToken(user._id);
    const userResponse = await User.findById(user._id).select('-password');

    res.status(200).json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find((u) => u._id === req.user.id);
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const { password, ...userResponse } = mockUser;
    return res.status(200).json({
      success: true,
      user: { id: mockUser._id, ...userResponse },
    });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await updateLoginStreak(user);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find((u) => u._id === req.user.id);
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const allowedUpdates = [
      'name',
      'college',
      'github',
      'linkedin',
      'leetcodeUsername',
      'githubUsername',
      'dailyGoal',
    ];
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        mockUser[field] = req.body[field];
      }
    });

    const { password, ...userResponse } = mockUser;
    return res.status(200).json({
      success: true,
      user: { id: mockUser._id, ...userResponse },
    });
  }

  try {
    const fieldsToUpdate = {
      name: req.body.name,
      college: req.body.college,
      github: req.body.github,
      linkedin: req.body.linkedin,
      leetcodeUsername: req.body.leetcodeUsername,
      githubUsername: req.body.githubUsername,
      dailyGoal: req.body.dailyGoal,
    };

    Object.keys(fieldsToUpdate).forEach(
      (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find((u) => u._id === req.user.id);
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (mockUser.password !== currentPassword) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }
    mockUser.password = newPassword;
    return res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  }

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please enter current and new passwords' });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find((u) => u.email === email.toLowerCase());
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'There is no user with that email' });
    }
    const token = 'mock-reset-token-12345';
    mockUser.resetPasswordToken = token;
    mockUser.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    console.log(`\n[MOCK PASSWORD RESET] Token for user ${mockUser.name} is: ${token}\n`);

    return res.status(200).json({
      success: true,
      message: 'Password reset link sent (MOCK Mode: check console logs)',
    });
  }

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'There is no user with that email' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;
    const message = `Please click the link below to reset your password:\n\n${resetUrl}\n\nValid for 10 minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Code2Hire Password Reset Request',
        message,
        html: `<div style="font-family: Arial; padding:20px;"><h2>Reset Password</h2><p>Click <a href="${resetUrl}">here</a> to reset your password.</p></div>`,
      });

      res.status(200).json({ success: true, message: 'Password reset link sent to email' });
    } catch (err) {
      console.error(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/reset-password/:resettoken
// @access  Public
exports.resetPassword = async (req, res) => {
  const { password } = req.body;
  const resetToken = req.params.resettoken;

  if (global.MOCK_MODE) {
    const mockUser = global.mockDb.users.find(
      (u) => u.resetPasswordToken === resetToken && u.resetPasswordExpire > Date.now()
    );
    if (!mockUser) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    mockUser.password = password;
    mockUser.resetPasswordToken = undefined;
    mockUser.resetPasswordExpire = undefined;

    const token = signToken(mockUser._id);

    return res.status(200).json({
      success: true,
      token,
      message: 'Password reset successful',
    });
  }

  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      token,
      message: 'Password reset successful',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get global leaderboard
// @route   GET /api/auth/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res) => {
  if (global.MOCK_MODE) {
    const leaderboard = global.mockDb.users.map((u) => {
      const solvedCount = global.mockDb.progress.filter((p) => p.userId === u._id).length;
      return {
        _id: u._id,
        name: u.name,
        college: u.college,
        streak: u.streak,
        longestStreak: u.longestStreak,
        leetcodeUsername: u.leetcodeUsername,
        githubUsername: u.githubUsername,
        solvedCount,
      };
    }).sort((a, b) => b.solvedCount - a.solvedCount || b.streak - a.streak);

    return res.status(200).json({
      success: true,
      count: leaderboard.length,
      leaderboard,
    });
  }

  try {
    const leaderboard = await User.aggregate([
      {
        $lookup: {
          from: 'progresses',
          localField: '_id',
          foreignField: 'userId',
          as: 'progress',
        },
      },
      {
        $project: {
          name: 1,
          college: 1,
          streak: 1,
          longestStreak: 1,
          leetcodeUsername: 1,
          githubUsername: 1,
          solvedCount: { $size: '$progress' },
        },
      },
      {
        $sort: { solvedCount: -1, streak: -1 },
      },
      {
        $limit: 100,
      },
    ]);

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      leaderboard,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
