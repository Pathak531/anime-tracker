const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const Show = require('../models/Show');

// @route   GET /api/shows
// @desc    Get all shows (admin only)
// @access  Private (Admin)
router.get('/shows', auth, isAdmin, async (req, res) => {
  try {
    const shows = await Show.find().sort({ createdAt: -1 });
    res.json({ shows });
  } catch (error) {
    console.error('Get shows error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get shows'
    });
  }
});

// @route   GET /api/shows/search
// @desc    Search for shows
// @access  Public
router.get('/search', async (req, res) => {
  try {
    // TODO: Implement show search
    res.json({ message: 'Show search endpoint - coming soon' });
  } catch (error) {
    console.error('Show search error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to search shows'
    });
  }
});

// @route   GET /api/shows/:id
// @desc    Get show details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    // TODO: Implement show details retrieval
    res.json({ message: 'Show details endpoint - coming soon' });
  } catch (error) {
    console.error('Get show details error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get show details'
    });
  }
});

// @route   GET /api/shows/popular
// @desc    Get popular shows
// @access  Public
router.get('/popular', async (req, res) => {
  try {
    // TODO: Implement popular shows
    res.json({ message: 'Popular shows endpoint - coming soon' });
  } catch (error) {
    console.error('Get popular shows error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get popular shows'
    });
  }
});

module.exports = router;

