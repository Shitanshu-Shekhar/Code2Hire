const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'code2hire_jwt_secret_key_123');

      // Check mock mode
      if (global.MOCK_MODE) {
        const mockUser = global.mockDb.users.find((u) => u._id === decoded.id);
        if (!mockUser) {
          return res.status(401).json({ success: false, message: 'Not authorized, session user not found' });
        }
        // Exclude password field
        const { password, ...userWithoutPassword } = mockUser;
        req.user = { id: mockUser._id, ...userWithoutPassword };
        return next();
      }

      // MongoDB mode
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
