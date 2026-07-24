const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verifies the JWT (from the httpOnly cookie, or an Authorization: Bearer
 * header as a fallback) and attaches the authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.jwt;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
  }
};

/**
 * Restricts a route to users with role === 'teacher'.
 * Must be used AFTER `protect` so req.user is populated.
 */
const teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === 'teacher') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied: teacher privileges required' });
};

module.exports = { protect, teacherOnly };
