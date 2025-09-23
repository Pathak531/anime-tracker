const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const JWT_EXPIRES_IN = '7d';

// Helper to generate JWT token
function generateToken(user) {
    return jwt.sign({ id: user._id, username: user.username, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Register new user
router.post(
    '/register',
    [
        body('username')
            .trim()
            .isLength({ min: 3, max: 30 }).withMessage('Username must be between 3 and 30 characters.')
            .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Username can only contain letters, numbers, underscores, and hyphens.')
            .custom(async (username) => {
                const user = await User.findOne({ username });
                if (user) {
                    return Promise.reject('Username already exists');
                }
            }),
        body('email')
            .isEmail().withMessage('Please enter a valid email address.')
            .normalizeEmail()
            .custom(async (email) => {
                const user = await User.findOne({ email });
                if (user) {
                    return Promise.reject('Email already exists');
                }
            }),
        body('password')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.')
            .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.')
            .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter.')
            .matches(/\d/).withMessage('Password must contain at least one number.'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Validation failed',
                details: errors.array(),
            });
        }

        try {
            const { username, email, password } = req.body;

            const user = new User({ username, email, password });
            await user.save();

            const token = generateToken(user);

            const userData = {
                id: user._id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin
            };

            logger.info(`User registered successfully: ${user.email}`);
            res.status(201).json({ token, user: userData });
        } catch (error) {
            logger.error('Error during user registration:', {
                errorMessage: error.message,
                stack: error.stack,
                requestBody: req.body,
            });
            res.status(500).json({ message: 'Server error' });
        }
    }
);

// Login user
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    logger.info(`Login attempt for username: ${username}`);

    // Validate input (using a simple check for login)
    if (!username || !password) {
      logger.warn('Login failed: Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [{ username: username }, { email: username }],
    }).select('+password');

    if (!user) {
      logger.warn(`Login failed: User not found for username: ${username}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.warn(`Login failed: Password mismatch for username: ${username}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user);

    // Return user info without password
    const userData = {
      id: user._id,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin,
      bio: user.bio,
      preferences: user.preferences,
      isWatchlistPublic: user.isWatchlistPublic
    };

    logger.info(`Login successful for username: ${username}`);

    res.json({ token, user: userData });
  } catch (error) {
    logger.error('Login error:', { errorMessage: error.message, stack: error.stack });
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userData = {
      id: user._id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      preferences: user.preferences,
      isAdmin: user.isAdmin,
      isWatchlistPublic: user.isWatchlistPublic
    };

    res.json({ user: userData });
  } catch (error) {
    logger.error('Get profile error:', { errorMessage: error.message, stack: error.stack });
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/auth/me
// @desc    Update current user profile (preferences, bio, etc.)
// @access  Private
router.put('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { preferences, bio, isWatchlistPublic } = req.body;

    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    if (bio !== undefined) user.bio = bio;
    if (isWatchlistPublic !== undefined) user.isWatchlistPublic = isWatchlistPublic;

    await user.save();

    const userData = {
      id: user._id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      preferences: user.preferences,
      isAdmin: user.isAdmin,
      isWatchlistPublic: user.isWatchlistPublic,
    };

    res.json({ message: 'Profile updated successfully', user: userData });
  } catch (error) {
    logger.error('Update profile error:', { errorMessage: error.message, stack: error.stack });
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
