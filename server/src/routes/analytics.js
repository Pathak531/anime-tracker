const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Watchlist = require('../models/Watchlist');
const User = require('../models/User');
const Show = require('../models/Show');
const Rating = require('../models/Rating');
const Review = require('../models/Review');

// @route   GET /api/analytics/user-stats/:userId
// @desc    Get comprehensive user statistics for analytics dashboard
// @access  Private
router.get('/user-stats/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Fetch user's watchlist items with show details
    const watchlistItems = await Watchlist.find({ user: userId }).populate('show');

    // Fetch user's ratings and reviews
    const [ratings, reviews] = await Promise.all([
      Rating.find({ userId }),
      Review.find({ userId })
    ]);

    // Calculate basic stats
    let totalWatchTime = 0;
    let completedCount = 0;
    let totalCount = watchlistItems.length;
    const genreCounts = {};
    const statusCounts = {
      watching: 0,
      completed: 0,
      'on-hold': 0,
      dropped: 0,
      'plan-to-watch': 0
    };

    // Process watchlist items
    for (const item of watchlistItems) {
      if (item.show) {
        const duration = item.show.duration || 25; // Default 25 minutes per episode
        const episodesWatched = item.episodesWatched || 0;
        totalWatchTime += duration * episodesWatched;

        // Count by status
        const status = item.status || 'plan-to-watch';
        statusCounts[status] = (statusCounts[status] || 0) + 1;

        if (status === 'completed') {
          completedCount++;
        }

        // Count genres
        if (item.show.genres && item.show.genres.length > 0) {
          item.show.genres.forEach((genre) => {
            genreCounts[genre] = (genreCounts[genre] || 0) + 1;
          });
        }
      }
    }

    // Calculate average rating from ratings and reviews
    const allRatings = [
      ...ratings.map(r => r.rating),
      ...reviews.map(r => r.rating)
    ];
    const averageRating = allRatings.length > 0
      ? allRatings.reduce((sum, rating) => sum + rating, 0) / allRatings.length
      : 0;

    // Calculate watch history by month (last 12 months)
    const watchHistory = {};
    const watchTimeHistory = {};
    const episodesHistory = {};
    const last12Months = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().slice(0, 7); // YYYY-MM format
      last12Months.push(monthKey);
      watchHistory[monthKey] = 0;
      watchTimeHistory[monthKey] = 0;
      episodesHistory[monthKey] = 0;
    }

    // Count shows added by month and accumulate watch time/episodes by update month
    watchlistItems.forEach(item => {
      if (item.createdAt) {
        const monthKey = item.createdAt.toISOString().slice(0, 7);
        if (watchHistory[monthKey] !== undefined) {
          watchHistory[monthKey]++;
        }
      }

      if (item.updatedAt) {
        const updateMonthKey = item.updatedAt.toISOString().slice(0, 7);
        if (watchTimeHistory[updateMonthKey] !== undefined && item.show) {
          const duration = item.show.duration || 25;
          const episodesWatched = item.episodesWatched || 0;
          watchTimeHistory[updateMonthKey] += duration * episodesWatched;
          episodesHistory[updateMonthKey] += episodesWatched;
        }
      }
    });

    // Calculate completion rate
    const completionRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    // Get top genres
    const topGenres = Object.entries(genreCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    // Calculate activity metrics
    const recentActivity = watchlistItems
      .filter(item => item.updatedAt)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5)
      .map(item => ({
        showTitle: item.show?.title || 'Unknown Show',
        status: item.status,
        updatedAt: item.updatedAt,
        episodesWatched: item.episodesWatched || 0
      }));

    res.json({
      // Basic stats
      totalWatchTime, // in minutes
      completionRate, // percentage
      totalShows: totalCount,
      averageRating: parseFloat(averageRating.toFixed(1)),

      // Status distribution
      statusDistribution: statusCounts,

      // Genre preferences
      genrePreferences: genreCounts,
      topGenres,

      // Watch history over time
      watchHistory: last12Months.map(month => ({
        month,
        count: watchHistory[month]
      })),

      // Watch time history over time (minutes)
      watchTimeHistory: last12Months.map(month => ({
        month,
        minutes: watchTimeHistory[month]
      })),

      // Episodes watched history over time
      episodesHistory: last12Months.map(month => ({
        month,
        episodes: episodesHistory[month]
      })),

      // Recent activity
      recentActivity,

      // Additional insights
      ratingsCount: ratings.length,
      reviewsCount: reviews.length,
      completedShows: completedCount,
      currentlyWatching: statusCounts.watching
    });
  } catch (error) {
    console.error('Analytics user-stats error:', error);
    res.status(500).json({ error: 'Server error fetching user stats' });
  }
});

module.exports = router;
