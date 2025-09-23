const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const Discussion = require('../models/Discussion');
const User = require('../models/User');
const Club = require('../models/Club');
const Show = require('../models/Show');
const Season = require('../models/Season');
const Episode = require('../models/Episode');
const Watchlist = require('../models/Watchlist');
const Review = require('../models/Review');
const Poll = require('../models/Poll');
const Report = require('../models/Report');
const Settings = require('../models/Settings');
const mongoose = require('mongoose');

// Define Announcement Schema and Model here for now.
// For better structure, this should be in its own file: /models/Announcement.js
const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ['info', 'warning', 'success', 'error'],
    default: 'info'
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);





// Assuming a Settings model exists or will be created
// const Settings = require('../models/Settings');


// @route   GET /api/admin/discussions
// @desc    Get all discussions for admin management
// @access  Admin only
router.get('/discussions', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const discussions = await Discussion.find(query)
      .populate('author', 'username isBanned')
      .populate('club', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('title content author club isLocked isPinned createdAt lastReply viewCount replyCount');

    const total = await Discussion.countDocuments(query);

    res.json({
      discussions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin discussions error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get discussions'
    });
  }
});

// @route   DELETE /api/admin/discussions/:id
// @desc    Delete discussion
// @access  Admin only
router.delete('/discussions/:id', adminAuth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Discussion not found'
      });
    }

    // Update club's post count
    await Club.findByIdAndUpdate(discussion.club, { $inc: { postCount: -1 } });

    await Discussion.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Discussion deleted successfully'
    });
  } catch (error) {
    console.error('Delete discussion error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete discussion'
    });
  }
});

// @route   PUT /api/admin/discussions/:id/lock
// @desc    Lock/unlock discussion
// @access  Admin only
router.put('/discussions/:id/lock', adminAuth, async (req, res) => {
  try {
    const { locked } = req.body;

    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Discussion not found'
      });
    }

    discussion.isLocked = locked;
    await discussion.save();

    res.json({
      message: `Discussion ${locked ? 'locked' : 'unlocked'} successfully`,
      discussion
    });
  } catch (error) {
    console.error('Lock discussion error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update discussion'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users for admin management
// @access  Admin only
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('username email isAdmin isModerator isBanned createdAt lastLogin');

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get users'
    });
  }
});

// @route   PUT /api/admin/users/:id/admin
// @desc    Promote/demote user admin status
// @access  Admin only
router.put('/users/:id/admin', adminAuth, async (req, res) => {
  try {
    const { isAdmin } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found'
      });
    }

    user.isAdmin = isAdmin;
    await user.save();

    res.json({
      message: `User ${isAdmin ? 'promoted to' : 'demoted from'} admin successfully`,
      user: {
        _id: user._id,
        username: user.username,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Update user admin error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update user'
    });
  }
});

// @route   PUT /api/admin/users/:id/moderator
// @desc    Promote/demote user moderator status
// @access  Admin only
router.put('/users/:id/moderator', adminAuth, async (req, res) => {
  try {
    const { isModerator } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found'
      });
    }

    user.isModerator = isModerator;
    await user.save();

    res.json({
      message: `User ${isModerator ? 'promoted to' : 'demoted from'} moderator successfully`,
      user: {
        _id: user._id,
        username: user.username,
        isModerator: user.isModerator
      }
    });
  } catch (error) {
    console.error('Update user moderator error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update user'
    });
  }
});

// @route   PUT /api/admin/users/:id/ban
// @desc    Ban/unban user
// @access  Admin only
router.put('/users/:id/ban', adminAuth, async (req, res) => {
  try {
    const { banned } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found'
      });
    }

    user.isBanned = banned;
    await user.save();

    res.json({
      message: `User ${banned ? 'banned' : 'unbanned'} successfully`,
      user: {
        _id: user._id,
        username: user.username,
        isBanned: user.isBanned
      }
    });
  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update user'
    });
  }
});

// @route   GET /api/admin/shows
// @desc    Get all shows for admin management
// @access  Admin only
router.get('/shows', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { originalTitle: { $regex: search, $options: 'i' } }
      ];
    }

    const shows = await Show.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
      // .select('title originalTitle type status createdAt'); // Select all fields for admin view

    const total = await Show.countDocuments(query);

    res.json({
      shows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin shows error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get shows'
    });
  }
});

// @route   POST /api/admin/shows
// @desc    Add new show
// @access  Admin only
router.post('/shows', adminAuth, async (req, res) => {
  try {
    const { title, description, genre, tags, releaseYear, language, streamingLinks } = req.body;

    const newShow = new Show({
      title,
      description,
      genre: genre ? genre.split(',').map(g => g.trim()) : [],
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      releaseYear: releaseYear ? parseInt(releaseYear) : null,
      language,
      streamingLinks: streamingLinks ? streamingLinks.split(',').map(l => l.trim()) : [],
      // Default values for fields not in the form
      status: 'ongoing',
      mediaType: 'tv', // Default to TV series
    });

    await newShow.save();

    res.status(201).json({
      message: 'Show added successfully',
      show: newShow
    });
  } catch (error) {
    console.error('Add show error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to add show'
    });
  }
});

// @route   PUT /api/admin/shows/:id
// @desc    Update show
// @access  Admin only
router.put('/shows/:id', adminAuth, async (req, res) => {
  try {
    const { title, description, genre, tags, releaseYear, language, streamingLinks, status, episodes, duration } = req.body;

    const show = await Show.findById(req.params.id);

    if (!show) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Show not found'
      });
    }

    // Update fields
    if (title !== undefined) show.title = title;
    if (description !== undefined) show.description = description;
    if (genre !== undefined) show.genre = Array.isArray(genre) ? genre : (genre || '').split(',').map(g => g.trim());
    if (tags !== undefined) show.tags = Array.isArray(tags) ? tags : (tags || '').split(',').map(t => t.trim());
    if (releaseYear !== undefined) show.releaseYear = releaseYear ? parseInt(releaseYear) : null;
    if (language !== undefined) show.language = language;
    if (streamingLinks !== undefined) show.streamingLinks = Array.isArray(streamingLinks) ? streamingLinks : (streamingLinks || '').split(',').map(l => l.trim());
    if (status !== undefined) show.status = status;
    if (episodes !== undefined) show.episodes = episodes ? parseInt(episodes) : null;
    if (duration !== undefined) show.duration = duration ? parseInt(duration) : null;

    await show.save();

    res.json({
      message: 'Show updated successfully',
      show
    });
  } catch (error) {
    console.error('Update show error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update show'
    });
  }
});

// @route   DELETE /api/admin/shows/:id
// @desc    Delete show
// @access  Admin only
router.delete('/shows/:id', adminAuth, async (req, res) => {
  try {
    const show = await Show.findById(req.params.id);

    if (!show) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Show not found'
      });
    }

    // Cascade delete: seasons, episodes, watchlist entries, reviews etc.
    await Season.deleteMany({ show: show._id });
    await Episode.deleteMany({ show: show._id });
    await Watchlist.deleteMany({ showId: show._id });
    await Review.deleteMany({ showId: show._id });

    await Show.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Show and all related data deleted successfully'
    });
  } catch (error) {
    console.error('Delete show error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete show'
    });
  }
});

// @route   GET /api/admin/clubs
// @desc    Get all clubs for admin management
// @access  Admin only
router.get('/clubs', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const clubs = await Club.find(query)
      .populate('creator', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('name description creator memberCount postCount createdAt isApproved');

    const total = await Club.countDocuments(query);

    res.json({
      clubs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin clubs error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get clubs'
    });
  }
});

// @route   PUT /api/admin/clubs/:id/approve
// @desc    Approve a club
// @access  Admin only
router.put('/clubs/:id/approve', adminAuth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    club.isApproved = true;
    await club.save();

    res.json({
      message: 'Club approved successfully',
      club: {
        _id: club._id,
        name: club.name,
        isApproved: club.isApproved
      }
    });
  } catch (error) {
    console.error('Approve club error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to approve club'
    });
  }
});

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics for admin
// @access  Admin only
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Basic counts
    const [totalUsers, activeUsersToday, activeUsersWeek, totalShows, activeClubs, activeDiscussions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastActive: { $gte: today } }),
      User.countDocuments({ lastActive: { $gte: weekAgo } }),
      Show.countDocuments(),
      Club.countDocuments(),
      Discussion.countDocuments()
    ]);

    // User growth over last 12 months
    const userGrowth = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const count = await User.countDocuments({
        createdAt: { $gte: date, $lt: nextMonth }
      });
      userGrowth.push({
        month: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
        users: count
      });
    }

    // Most watched shows (by watchlist count)
    const mostWatchedPipeline = [
      { $group: { _id: '$show', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
      { $lookup: { from: 'shows', localField: '_id', foreignField: '_id', as: 'show' } },
      { $unwind: '$show' },
      { $project: { title: '$show.title', count: 1 } }
    ];
    const mostWatchedResult = await Watchlist.aggregate(mostWatchedPipeline);
    const mostWatched = mostWatchedResult.length > 0 ? mostWatchedResult[0].title : 'No data';

    // Top club (placeholder)
    const topClub = 'Placeholder Club';

    // Popular genres - placeholder
    const popularGenres = [
      { genre: 'Action', percentage: 42 },
      { genre: 'Drama', percentage: 25 },
      { genre: 'Comedy', percentage: 18 },
      { genre: 'Romance', percentage: 10 },
      { genre: 'Sci-Fi', percentage: 5 }
    ];

    // Pending reports - placeholder
    const pendingReports = 14;
    const recentFlagged = 5;

    res.json({
      totalUsers,
      activeUsersToday,
      activeUsersWeek,
      totalShows,
      activeClubs,
      activeDiscussions,
      pendingReports,
      recentFlagged,
      popularGenres,
      userGrowth,
      mostWatched,
      topClub
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get dashboard stats'
    });
  }
});

// @route   GET /api/admin/polls
// @desc    Get all polls for admin management
// @access  Admin only
router.get('/polls', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const polls = await Poll.find(query)
      .populate('author', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('title options author createdAt isActive totalVotes');

    const total = await Poll.countDocuments(query);

    // Map polls to match frontend expectations
    const mappedPolls = polls.map(poll => ({
      _id: poll._id,
      question: poll.title,
      options: poll.options.map(opt => opt.text),
      author: poll.author,
      createdAt: poll.createdAt,
      status: poll.isActive ? 'active' : 'ended',
      votes: poll.totalVotes
    }));

    res.json({
      polls: mappedPolls,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin polls error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get polls'
    });
  }
});

// @route   DELETE /api/admin/polls/:id
// @desc    Delete poll
// @access  Admin only
router.delete('/polls/:id', adminAuth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Poll not found'
      });
    }

    await Poll.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Poll deleted successfully'
    });
  } catch (error) {
    console.error('Delete poll error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete poll'
    });
  }
});

// @route   GET /api/admin/reviews
// @desc    Get all reviews for admin management
// @access  Admin only
router.get('/reviews', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const query = {};
    if (search) {
      query.comment = { $regex: search, $options: 'i' };
    }

    const reviews = await Review.find(query)
      .populate({ path: 'userId', select: 'username isBanned' })
      .populate({ path: 'showId', select: 'title' })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments(query);

    res.json({
      reviews: reviews.map(r => ({
        _id: r._id,
        content: r.comment,
        user: r.userId,
        show: r.showId,
        rating: r.rating,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        isReported: r.isReported
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin reviews error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get reviews'
    });
  }
});

// @route   DELETE /api/admin/reviews/:id
// @desc    Delete review
// @access  Admin only
router.delete('/reviews/:id', adminAuth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Review not found'
      });
    }

    await Review.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete review'
    });
  }
});

// @route   GET /api/admin/reported-users
// @desc    Get reported users for admin management
// @access  Admin only
router.get('/reported-users', adminAuth, async (req, res) => {
  try {
    // Aggregate reports to find unique reported users and their report counts
    const reportedUserData = await Report.aggregate([
      { $group: { _id: '$author', reportCount: { $sum: 1 } } },
      { $sort: { reportCount: -1 } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          _id: '$userDetails._id',
          username: '$userDetails.username',
          email: '$userDetails.email',
          isBanned: '$userDetails.isBanned',
          reportCount: 1
        }
      }
    ]);

    res.json({ reportedUsers: reportedUserData });
  } catch (error) {
    console.error('Get admin reported users error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get reported users'
    });
  }
});

// @route   GET /api/admin/spoiler-reports
// @desc    Get all spoiler reports for admin management
// @access  Admin only
router.get('/spoiler-reports', adminAuth, async (req, res) => {
  try {
    const rawReports = await Report.find({ type: 'spoiler' })
      .populate('author', 'username')
      .populate('reportedBy', 'username')
      .sort({ createdAt: -1 })
      .lean();

    const reports = await Promise.all(rawReports.map(async (report) => {
      let content = 'Content not found or deleted.';
      if (report.contentType === 'review' && report.contentId) {
        const review = await Review.findById(report.contentId).select('comment');
        if (review) content = review.comment;
      } else if (report.contentType === 'discussion' && report.contentId) {
        const discussion = await Discussion.findById(report.contentId).select('content');
        if (discussion) content = discussion.content;
      }
      return {
        ...report,
        content,
      };
    }));

    res.json({
      reports,
    });
  } catch (error) {
    console.error('Get admin spoiler reports error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get spoiler reports'
    });
  }
});

// @route   GET /api/admin/spam-reports
// @desc    Get all spam reports for admin management
// @access  Admin only
router.get('/spam-reports', adminAuth, async (req, res) => {
  try {
    const rawReports = await Report.find({ type: 'spam' })
      .populate('author', 'username')
      .populate('reportedBy', 'username')
      .sort({ createdAt: -1 })
      .lean();

    const reports = await Promise.all(rawReports.map(async (report) => {
      let content = 'Content not found or deleted.';
      if (report.contentType === 'review' && report.contentId) {
        const review = await Review.findById(report.contentId).select('comment');
        if (review) content = review.comment;
      } else if (report.contentType === 'discussion' && report.contentId) {
        const discussion = await Discussion.findById(report.contentId).select('content');
        if (discussion) content = discussion.content;
      }
      return {
        ...report,
        content,
      };
    }));

    res.json({
      reports,
    });
  } catch (error) {
    console.error('Get admin spam reports error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get spam reports'
    });
  }
});

// --- Helper function for resolving reports ---
async function resolveReport(reportId) {
  const report = await Report.findById(reportId);
  if (!report) {
    throw { status: 404, message: 'Report not found' };
  }
  report.isResolved = true;
  await report.save();
  return report;
}

// --- Helper function for deleting reported content ---
async function deleteReportedContent(reportId) {
  const report = await Report.findById(reportId);
  if (!report) {
    throw { status: 404, message: 'Report not found' };
  }

  if (report.contentType === 'review') {
    await Review.findByIdAndDelete(report.contentId);
  } else if (report.contentType === 'discussion') {
    const discussion = await Discussion.findById(report.contentId);
    if (discussion) {
      await Club.findByIdAndUpdate(discussion.club, { $inc: { postCount: -1 } });
    }
    await Discussion.findByIdAndDelete(report.contentId);
  } else if (report.contentType === 'comment') {
    throw { status: 400, message: 'Comment deletion not yet implemented' };
  }

  report.isResolved = true;
  await report.save();
}

// --- Consolidated Report Routes ---

// @route   PUT /api/admin/reports/:id/resolve
// @desc    Resolve any report
// @access  Admin only
router.put('/reports/:id/resolve', adminAuth, async (req, res) => {
  try {
    const report = await resolveReport(req.params.id);
    res.json({ message: 'Report resolved successfully', report });
  } catch (error) {
    console.error('Resolve report error:', error);
    const status = error.status || 500;
    res.status(status).json({ error: 'Server error', message: error.message || 'Failed to resolve report' });
  }
});

// @route   DELETE /api/admin/reports/:id/content
// @desc    Delete content associated with any report
// @access  Admin only
router.delete('/reports/:id/content', adminAuth, async (req, res) => {
  try {
    await deleteReportedContent(req.params.id);
    res.json({ message: 'Content deleted and report resolved successfully' });
  } catch (error) {
    console.error('Delete reported content error:', error);
    const status = error.status || 500;
    res.status(status).json({ error: 'Server error', message: error.message || 'Failed to delete content' });
  }
});

// @route   GET /api/admin/analytics/user
// @desc    Get user analytics data
// @access  Admin only
router.get('/analytics/user', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const bannedUsers = await User.countDocuments({ isBanned: true });
    const newUsersLast30Days = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 30)) }
    });

    // Placeholder for active users, you can refine this logic
    const activeUsersLast7Days = await User.countDocuments({
      lastLogin: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
    });

    res.json({
      totalUsers,
      bannedUsers,
      newUsersLast30Days,
      activeUsersLast7Days,
      // Add more stats as needed
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get user analytics'
    });
  }
});

// @route   GET /api/admin/analytics/content
// @desc    Get content analytics data (top watched, highest rated)
// @access  Admin only
router.get('/analytics/content', adminAuth, async (req, res) => {
  try {
    // 1. Top Watched Shows (based on number of users who have it in their watchlist)
    const topWatched = await Watchlist.aggregate([
      { $group: { _id: '$showId', views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'shows',
          localField: '_id',
          foreignField: '_id',
          as: 'showDetails'
        }
      },
      { $unwind: '$showDetails' },
      { $project: { _id: 0, title: '$showDetails.title', views: 1 } }
    ]);

    // 2. Highest Rated Shows (based on average rating)
    const highestRated = await Show.find({ averageRating: { $exists: true, $ne: null } })
      .sort({ averageRating: -1 })
      .limit(5)
      .select('title averageRating');

    // Format the data to match frontend expectations
    const formattedHighestRated = highestRated.map(show => ({
      title: show.title,
      rating: parseFloat(show.averageRating.toFixed(1)) // Ensure rating is a number with one decimal place
    }));

    res.json({
      topWatched,
      highestRated: formattedHighestRated
    });

  } catch (error) {
    console.error('Get content analytics error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get content analytics'
    });
  }
});

// @route   GET /api/admin/analytics/engagement
// @desc    Get engagement analytics data (club activity, poll participation)
// @access  Admin only
router.get('/analytics/engagement', adminAuth, async (req, res) => {
  try {
    // 1. Club Activity (simple score based on members and posts)
    const clubActivity = await Club.aggregate([
      {
        $project: {
          name: 1,
          // Simple activity score: 1 point per member, 5 points per post
          activity: { $add: ['$memberCount', { $multiply: ['$postCount', 5] }] }
        }
      },
      { $sort: { activity: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, club: '$name', activity: 1 } }
    ]);

    // 2. Poll Participation (most votes)
    const pollParticipation = await Poll.find({ totalVotes: { $gt: 0 } })
      .sort({ totalVotes: -1 })
      .limit(5)
      .select('title totalVotes');

    const formattedPolls = pollParticipation.map(poll => ({
      poll: poll.title,
      votes: poll.totalVotes
    }));

    res.json({ clubActivity, pollParticipation: formattedPolls });
  } catch (error) {
    console.error('Get engagement analytics error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get engagement analytics'
    });
  }
});

// @route   GET /api/admin/settings
// @desc    Get application settings
// @access  Admin only
router.get('/settings', adminAuth, async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    res.json(settings);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get settings'
    });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update application settings
// @access  Admin only
router.put('/settings', adminAuth, async (req, res) => {
  try {
    // Use findOneAndUpdate with upsert to ensure the settings document is created if it doesn't exist
    // The 'new: true' option returns the document after the update
    const updatedSettings = await Settings.findOneAndUpdate({ singleton: 'singleton' }, req.body, { new: true, upsert: true });

    res.json({
      message: 'Settings updated successfully',
      settings: updatedSettings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update settings'
    });
  }
});

// --- Announcements Routes ---

// @route   GET /api/admin/announcements
// @desc    Get all announcements
// @access  Admin only
router.get('/announcements', adminAuth, async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to get announcements' });
  }
});

// @route   GET /api/admin/announcements/active
// @desc    Get active announcements for non-admin users
// @access  Public (or authenticated users)
router.get('/announcements/active', async (req, res) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: now } }
      ]
    }).sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (error) {
    console.error('Get active announcements error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to get active announcements' });
  }
});

// @route   POST /api/admin/announcements
// @desc    Create a new announcement
// @access  Admin only
router.post('/announcements', adminAuth, async (req, res) => {
  try {
    const { title, content, type, isActive, expiresAt } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const newAnnouncement = new Announcement({
      title,
      content,
      type,
      isActive,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    await newAnnouncement.save();
    res.status(201).json({ message: 'Announcement created', announcement: newAnnouncement });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to create announcement' });
  }
});

// @route   PUT /api/admin/announcements/:id
// @desc    Update an announcement
// @access  Admin only
router.put('/announcements/:id', adminAuth, async (req, res) => {
  try {
    const { title, content, type, isActive, expiresAt } = req.body;
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    if (title !== undefined) announcement.title = title;
    if (content !== undefined) announcement.content = content;
    if (type !== undefined) announcement.type = type;
    if (isActive !== undefined) announcement.isActive = isActive;
    if (expiresAt !== undefined) {
      announcement.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }

    await announcement.save();
    res.json({ message: 'Announcement updated', announcement });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to update announcement' });
  }
});

// @route   DELETE /api/admin/announcements/:id
// @desc    Delete an announcement
// @access  Admin only
router.delete('/announcements/:id', adminAuth, async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to delete announcement' });
  }
});

// @route   GET /api/admin/announcements/count
// @desc    Get count of active announcements
// @access  Admin only
router.get('/announcements/count', adminAuth, async (req, res) => {
  try {
    const count = await Announcement.countDocuments({ isActive: true });
    res.json({ count });
  } catch (error) {
    console.error('Get announcements count error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to get announcements count' });
  }
});

// @route   GET /api/admin/reports/count
// @desc    Get count of unresolved reports
// @access  Admin only
router.get('/reports/count', adminAuth, async (req, res) => {
  try {
    const count = await Report.countDocuments({ isResolved: false });
    res.json({ count });
  } catch (error) {
    console.error('Get report count error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to get report count' });
  }
});


module.exports = router;
