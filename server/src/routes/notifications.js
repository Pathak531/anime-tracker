const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

// Define Announcement schema and model (same as in admin.js)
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

router.get('/', auth, async (req, res) => {
  try {
    // Fetch user notifications
    const userNotifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    // Fetch active announcements (not expired)
    const now = new Date();
    const announcements = await Announcement.find({
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: now } }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(10);

    // Map announcements to have similar shape and add type field
    const mappedAnnouncements = announcements.map(a => ({
      _id: a._id,
      title: a.title,
      message: a.content,
      type: 'announcement',
      isRead: false,
      createdAt: a.createdAt
    }));

    // Combine and sort them
    const combined = [...userNotifications, ...mappedAnnouncements]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 50); // Limit total results

    // Add a 'type' field to distinguish them on the frontend for notifications
    const notifications = combined.map(item => ({
      ...item.toObject ? item.toObject() : item,
      type: item.type || (item.constructor ? item.constructor.modelName.toLowerCase() : 'notification'),
    }));

    res.json({ notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get notifications'
    });
  }
});

// @route   GET /api/notifications/count
// @desc    Get count of unread notifications for the user
// @access  Private
router.get('/count', auth, async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.user.id,
      isRead: false
    });
    res.json({ count });
  } catch (error) {
    console.error('Get notifications count error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get notifications count'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark a single notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Notification not found'
      });
    }

    if (notification.userId.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Not authorized'
      });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ notification });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to mark notification as read'
    });
  }
});

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { isRead: true }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to mark all notifications as read'
    });
  }
});

// @route   DELETE /api/notifications/all
// @desc    Delete all notifications for the current user
// @access  Private
router.delete('/all', auth, async (req, res) => {
  try {
    await Notification.deleteMany({ userId: req.user.id });

    res.json({ message: 'All notifications have been deleted.' });
  } catch (error) {
    console.error('Delete all notifications error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete all notifications'
    });
  }
});

module.exports = router;
