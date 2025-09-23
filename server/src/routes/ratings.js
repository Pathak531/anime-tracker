const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Rating = require('../models/Rating');

// Create or update a rating
router.post('/', auth, async (req, res) => {
  try {
    const { itemId, rating, comment } = req.body;
    const userId = req.user.id;

    // Validate rating value
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if rating already exists
    const existingRating = await Rating.findOne({ itemId, userId });

    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      existingRating.comment = comment;
      existingRating.updatedAt = new Date();
      await existingRating.save();

      res.json({
        message: 'Rating updated successfully',
        rating: existingRating
      });
    } else {
      // Create new rating
      const newRating = new Rating({
        itemId,
        userId,
        rating,
        comment
      });

      await newRating.save();

      res.status(201).json({
        message: 'Rating created successfully',
        rating: newRating
      });
    }
  } catch (error) {
    console.error('Error creating/updating rating:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get rating for a specific item by current user
router.get('/:itemId', auth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const rating = await Rating.findOne({ itemId, userId });

    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json({ rating });
  } catch (error) {
    console.error('Error fetching rating:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all ratings for an item (with user info)
router.get('/item/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;

    const ratings = await Rating.find({ itemId })
      .populate('userId', 'username')
      .sort({ createdAt: -1 });

    // Calculate average rating
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
      : 0;

    res.json({
      ratings,
      totalRatings,
      averageRating: Math.round(averageRating * 10) / 10
    });
  } catch (error) {
    console.error('Error fetching item ratings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:itemId', auth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const rating = await Rating.findOneAndDelete({ itemId, userId });

    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
