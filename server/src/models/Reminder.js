const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // Optional link to an internal Show document if available
  showId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show',
    default: null,
    index: true,
  },
  // For TMDB items when Show doc is not created/mapped yet
  tmdb: {
    id: { type: Number, default: null },
    mediaType: { type: String, enum: ['movie', 'tv', null], default: null },
    title: { type: String, default: '' },
  },
  // Human label for the reminder (e.g., Next Episode, Season Premiere, Custom)
  label: {
    type: String,
    default: 'Reminder',
  },
  // When to trigger the reminder (UTC)
  scheduledAt: {
    type: Date,
    required: true,
    index: true,
  },
  // Delivery channel(s)
  channel: {
    type: String,
    enum: ['email', 'push'],
    default: 'email',
    index: true,
  },
  // Delivery status
  delivered: {
    type: Boolean,
    default: false,
    index: true,
  },
  deliveredAt: {
    type: Date,
    default: null,
  },
  // Optional metadata
  notes: {
    type: String,
    default: '',
  },
  timezone: {
    type: String,
    default: null,
  },
  // For future: recurrence rules (not used initially)
  recurrence: {
    type: {
      frequency: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },
      interval: { type: Number, default: 1 },
      count: { type: Number, default: null },
    },
    default: { frequency: 'none', interval: 1, count: null },
  },
}, { timestamps: true });

// Index to efficiently fetch due reminders
reminderSchema.index({ delivered: 1, scheduledAt: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
