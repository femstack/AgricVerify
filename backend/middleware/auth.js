// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Verify JWT token
// const authenticate = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (!token) {
//       return res.status(401).json({
//         success: false,
//         message: 'Access denied. No token provided.'
//       });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id).select('-password -refreshToken');
    
//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         message: 'Invalid token. User not found.'
//       });
//     }

//     if (!user.isActive) {
//       return res.status(401).json({
//         success: false,
//         message: 'Account has been deactivated.'
//       });
//     }

//     req.user = user;
//     next();
//   } catch (error) {
//     if (error.name === 'TokenExpiredError') {
//       return res.status(401).json({
//         success: false,
//         message: 'Token has expired.'
//       });
//     }
    
//     return res.status(401).json({
//       success: false,
//       message: 'Invalid token.'
//     });
//   }
// };

// // Role-based authorization
// const authorize = (...roles) => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         message: 'Authentication required.'
//       });
//     }

//     if (!roles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: `Access denied. Required role: ${roles.join(' or ')}`
//       });
//     }

//     next();
//   };
// };

// // Optional authentication (for public endpoints that can benefit from user context)
// const optionalAuth = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (token) {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       const user = await User.findById(decoded.id).select('-password -refreshToken');
      
//       if (user && user.isActive) {
//         req.user = user;
//       }
//     }
    
//     next();
//   } catch (error) {
//     // Continue without authentication for optional auth
//     next();
//   }
// };

// module.exports = {
//   authenticate,
//   authorize,
//   optionalAuth
// };


const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Session-based authentication (for web app)
const authenticateSession = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    const user = await User.findById(req.session.userId).select('-password -refreshToken');
    
    if (!user) {
      req.session.destroy();
      return res.status(401).json({
        success: false,
        message: 'User not found. Please log in again.'
      });
    }

    if (!user.isActive) {
      req.session.destroy();
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
      error: error.message
    });
  }
};

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password -refreshToken');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired.'
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Flexible authentication (session or token)
const authenticate = async (req, res, next) => {
  // Check for session first (web app)
  if (req.session && req.session.userId) {
    return authenticateSession(req, res, next);
  }
  
  // Fall back to token authentication (mobile app/API)
  return authenticateToken(req, res, next);
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }

    next();
  };
};

// Optional authentication (for public endpoints that can benefit from user context)
const optionalAuth = async (req, res, next) => {
  try {
    // Check session first
    if (req.session && req.session.userId) {
      const user = await User.findById(req.session.userId).select('-password -refreshToken');
      if (user && user.isActive) {
        req.user = user;
      }
      return next();
    }
    
    // Check token
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password -refreshToken');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};

module.exports = {
  authenticate,
  authenticateSession,
  authenticateToken,
  authorize,
  optionalAuth
};