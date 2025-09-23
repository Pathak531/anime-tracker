const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Review = require('../models/Review');

// @route   GET /api/users/profile/:username
// @desc    Get user profile by username
// @access  Public
router.get('/profile/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Fetch user's recent reviews and populate show details
    const reviews = await Review.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10) // Limit to recent reviews for the profile page
      .populate('showId', 'title coverImage mediaType tmdbId');

    const publicProfile = {
      _id: user._id,
      username: user.username,
      bio: user.bio,
      createdAt: user.createdAt,
      reviews: reviews.filter(r => r.showId) // Filter out reviews with no linked show
    };

    res.json({ success: true, data: publicProfile });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    });
  }
});

// @route   GET /api/users/search
// @desc    Search users
// @access  Public
router.get('/search', auth, async (req, res) => {
  try {
    const { query } = req.query;

    let searchCriteria = { _id: { $ne: req.user.id } }; // Always exclude current user

    if (query && query.trim()) {
      // If there's a search query, filter by username
      searchCriteria.username = { $regex: query.trim(), $options: 'i' };
    }
    // If no query, return all users (excluding current user)

    // Find users by criteria
    const users = await User.find(searchCriteria)
    .limit(20) // Increased limit for better UX
    .select('username _id')
    .sort({ username: 1 }); // Sort alphabetically

    res.json({ users });
  } catch (error) {
    console.error('User search error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to search users'
    });
  }
});

module.exports = router;
