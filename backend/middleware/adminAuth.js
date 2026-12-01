const User = require('../models/User');

/**
 * Middleware to verify that the authenticated user has admin privileges.
 * Must be placed after `auth` middleware.
 */
module.exports = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (req.user.role === 'admin') {
      return next();
    }

    const userId = req.user.userId || req.user.id || req.user._id;
    if (!userId) {
      return res.status(403).json({
        success: false,
        message: 'Admin access denied',
      });
    }

    const user = await User.findById(userId).select('role');
    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    }

    req.user.role = user.role;
    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error verifying admin privileges',
      error: error.message,
    });
  }
};
