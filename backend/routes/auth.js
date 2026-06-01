// const express = require('express');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');
// const { validate, userValidation } = require('../middleware/validation');
// const { authenticate } = require('../middleware/auth');

// const router = express.Router();

// // Generate JWT tokens
// const generateTokens = (userId) => {
//   const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
//     expiresIn: process.env.JWT_EXPIRE
//   });
  
//   const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
//     expiresIn: process.env.JWT_REFRESH_EXPIRE
//   });
  
//   return { accessToken, refreshToken };
// };

// // @route   POST /api/auth/register
// // @desc    Register new user
// // @access  Public
// router.post('/register', validate(userValidation.register), async (req, res) => {
//   try {
//     const { email, phone } = req.validatedData;

//     // Check if user already exists
//     const existingUser = await User.findOne({
//       $or: [{ email }, { phone }]
//     });

//     if (existingUser) {
//       return res.status(400).json({
//         success: false,
//         message: 'User with this email or phone already exists'
//       });
//     }

//     // Create new user
//     const user = new User(req.validatedData);
//     await user.save();

//     // Generate tokens
//     const { accessToken, refreshToken } = generateTokens(user._id);
    
//     // Save refresh token
//     user.refreshToken = refreshToken;
//     await user.save();

//     res.status(201).json({
//       success: true,
//       message: 'User registered successfully',
//       data: {
//         user,
//         accessToken,
//         refreshToken
//       }
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Registration failed',
//       error: error.message
//     });
//   }
// });

// // @route   POST /api/auth/login
// // @desc    Login user
// // @access  Public
// router.post('/login', validate(userValidation.login), async (req, res) => {
//   try {
//     const { email, password } = req.validatedData;

//     // Find user and include password for comparison
//     const user = await User.findOne({ email }).select('+password');

//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         message: 'Invalid email or password'
//       });
//     }

//     // Check if account is active
//     if (!user.isActive) {
//       return res.status(401).json({
//         success: false,
//         message: 'Account has been deactivated'
//       });
//     }

//     // Verify password
//     const isPasswordValid = await user.comparePassword(password);

//     if (!isPasswordValid) {
//       return res.status(401).json({
//         success: false,
//         message: 'Invalid email or password'
//       });
//     }

//     // Generate tokens
//     const { accessToken, refreshToken } = generateTokens(user._id);
    
//     // Update user with refresh token and last login
//     user.refreshToken = refreshToken;
//     user.lastLogin = new Date();
//     await user.save();

//     // Remove password from response
//     user.password = undefined;

//     res.json({
//       success: true,
//       message: 'Login successful',
//       data: {
//         user,
//         accessToken,
//         refreshToken
//       }
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Login failed',
//       error: error.message
//     });
//   }
// });

// // @route   POST /api/auth/refresh
// // @desc    Refresh access token
// // @access  Public
// router.post('/refresh', async (req, res) => {
//   try {
//     const { refreshToken } = req.body;

//     if (!refreshToken) {
//       return res.status(401).json({
//         success: false,
//         message: 'Refresh token required'
//       });
//     }

//     // Verify refresh token
//     const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
//     const user = await User.findById(decoded.id);

//     if (!user || user.refreshToken !== refreshToken) {
//       return res.status(401).json({
//         success: false,
//         message: 'Invalid refresh token'
//       });
//     }

//     // Generate new tokens
//     const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
    
//     // Update refresh token
//     user.refreshToken = newRefreshToken;
//     await user.save();

//     res.json({
//       success: true,
//       data: {
//         accessToken,
//         refreshToken: newRefreshToken
//       }
//     });
//   } catch (error) {
//     res.status(401).json({
//       success: false,
//       message: 'Token refresh failed',
//       error: error.message
//     });
//   }
// });

// // @route   POST /api/auth/logout
// // @desc    Logout user
// // @access  Private
// router.post('/logout', authenticate, async (req, res) => {
//   try {
//     // Clear refresh token
//     req.user.refreshToken = undefined;
//     await req.user.save();

//     res.json({
//       success: true,
//       message: 'Logout successful'
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Logout failed',
//       error: error.message
//     });
//   }
// });

// // @route   GET /api/auth/me
// // @desc    Get current user
// // @access  Private
// router.get('/me', authenticate, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id)
//       .populate('supplierDetails.certifications');

//     res.json({
//       success: true,
//       data: { user }
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch user data',
//       error: error.message
//     });
//   }
// });

// module.exports = router;


const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validate, userValidation } = require('../middleware/validation');
const { authenticate, authenticateSession } = require('../middleware/auth');

const router = express.Router();

// Generate JWT tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
  
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE
  });
  
  return { accessToken, refreshToken };
};

// Set secure cookie
const setAuthCookie = (res, user) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  };
  
  res.cookie('agriverify_user', JSON.stringify({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }), cookieOptions);
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post("/register", validate(userValidation.register), async (req, res) => {
  try {
    const { email, phone } = req.validatedData;

    // 🔹 Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email or phone already exists",
      });
    }

    // 🔹 Create and save new user
    const user = new User(req.validatedData);
    await user.save();

    // 🔹 Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Save refresh token (hashed if possible)
    user.refreshToken = refreshToken;
    await user.save();

    // 🔹 Set session + cookie (for web)
    req.session.userId = user._id;
    setAuthCookie(res, user);

    // 🔹 Build safe user response (no password, no refreshToken)
    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      location: user.location,
      languagePreference: user.languagePreference,
    };

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { user: safeUser },
    });
  } catch (error) {
    console.error("❌ Registration failed:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
});


// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validate(userValidation.login), async (req, res) => {
  try {
    const { email, password } = req.validatedData;

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);
    
    // Update user with refresh token and last login
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    // Set session and cookie for web app
    req.session.userId = user._id;
    setAuthCookie(res, user);

    // Remove password from response
    user.password = undefined;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
    
    // Update refresh token
    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token refresh failed',
      error: error.message
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post("/logout", async (req, res) => {
  try {
    // Destroy session
    req.session.destroy(() => {
      res.clearCookie("agriverify_session"); // 👈 clear cookie
      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    });
  } catch (error) {
    console.error("❌ Logout failed:", error);
    return res.status(500).json({
      success: false,
      message: "Logout failed",
      error: error.message,
    });
  }
});

// @route   GET /api/auth/session
// @desc    Check session status
// @access  Public
router.get('/session', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({
      success: true,
      authenticated: true,
      sessionId: req.session.id
    });
  } else {
    res.json({
      success: true,
      authenticated: false
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('supplierDetails.certifications');

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user data',
      error: error.message
    });
  }
});

module.exports = router;