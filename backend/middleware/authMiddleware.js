const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Reads Authorization: Bearer <token>
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  // If no token, return 401 Unauthorized
  if (!token) {
    return res.status(401).json({ message: 'Authentication token missing' });
  }
  // If token is invalid, return 401 Unauthorized
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid token subject' });
    }
    // If token is valid, attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// role check
const authorizeRoles = (...roles) => (req, res, next) => {
  // If user is not authenticated or does not have the required role, return 403 Forbidden
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden for this role' });
  }
  // If user is authenticated and has the required role, continue
  next();
};

// Guest and expired sessions can still open the dialer; skip attaching a user.
const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  // If no token, continue
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (user) {
      req.user = user;
    }
  } catch {
    
  }
  return next();
};

module.exports = { authenticate, authorizeRoles, optionalAuthenticate };