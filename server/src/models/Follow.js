const mongoose = require('mongoose');

const followSchema = new mongoose.Schema({
  followerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  followingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Compound index to ensure unique follower-following pairs
followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

// Index for efficient queries
followSchema.index({ followerId: 1 });
followSchema.index({ followingId: 1 });

module.exports = mongoose.model('Follow', followSchema);
