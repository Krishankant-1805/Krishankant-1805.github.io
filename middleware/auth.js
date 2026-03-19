const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - require authentication
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        error: 'Not authorized to access this resource'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          error: 'User not found'
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        error: 'Not authorized, token failed'
      });
    }
  } catch (error) {
    res.status(500).json({
      error: 'Server error during authentication'
    });
  }
};

// Check if user owns the resource or is admin
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'User not authenticated'
      });
    }

    // For now, all authenticated users have access
    // In the future, you could add role-based access control
    next();
  };
};

module.exports = {
  protect,
  authorize
};