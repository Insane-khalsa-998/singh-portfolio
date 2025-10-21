const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const generateToken = (userId, role) => {
  return jwt.sign(
    {
      userId,
      role,
      type: 'access'
    },
    process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      issuer: 'portfolio-backend',
      audience: 'portfolio-frontend'
    }
  );
};

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');

    const user = await User.findById(decoded.userId).select('-password');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid or user is inactive.'
      });
    }

    req.user = user;
    req.token = token;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired.'
      });
    }

    console.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Token verification failed.'
    });
  }
};

// Check if user has required role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Check if user is admin
const requireAdmin = requireRole(['admin']);

// Check if user is admin or editor
const requireEditor = requireRole(['admin', 'editor']);

// Optional authentication (sets req.user if token is provided)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');
      const user = await User.findById(decoded.userId).select('-password');

      if (user && user.isActive) {
        req.user = user;
        req.token = token;
      }
    }

    next();
  } catch (error) {
    // For optional auth, we don't fail if token is invalid
    next();
  }
};

// Rate limiting for auth endpoints
const authLimiter = (req, res, next) => {
  // Simple in-memory rate limiting for auth endpoints
  const clientIP = req.ip || req.connection.remoteAddress;
  const key = `auth:${clientIP}`;

  // Store attempt counts (in production, use Redis)
  if (!global.authAttempts) {
    global.authAttempts = new Map();
  }

  const attempts = global.authAttempts.get(key) || { count: 0, resetTime: Date.now() + 60000 }; // 1 minute window

  if (attempts.resetTime < Date.now()) {
    attempts.count = 0;
    attempts.resetTime = Date.now() + 60000;
  }

  attempts.count++;
  global.authAttempts.set(key, attempts);

  if (attempts.count > 5) {
    return res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again in 1 minute.'
    });
  }

  next();
};

module.exports = {
  generateToken,
  verifyToken,
  requireRole,
  requireAdmin,
  requireEditor,
  optionalAuth,
  authLimiter
};
