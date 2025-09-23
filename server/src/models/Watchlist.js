const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  showId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show',
    required: true
  },
  status: {
    type: String,
    enum: ['watching', 'completed', 'on-hold', 'dropped', 'plan-to-watch'],
    default: 'plan-to-watch'
  },
  progress: {
    episodesWatched: {
      type: Number,
      default: 0
    },
    currentEpisode: {
      type: Number,
      default: 0
    },
    totalEpisodes: {
      type: Number,
      default: 0
    },
    timeWatched: {
      type: Number,
      default: 0 // in minutes
    }
  },
  rating: {
    type: Number,
    min: 1,
    max: 10,
    default: null
  },
  review: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    default: null
  },
  startDate: {
    type: Date,
    default: null
  },
  finishDate: {
    type: Date,
    default: null
  },
  rewatches: {
    type: Number,
    default: 0
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  strictPopulate: false
});

// Compound index to ensure unique user-show pairs
watchlistSchema.index({ userId: 1, showId: 1 }, { unique: true });
watchlistSchema.index({ status: 1 });
watchlistSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Watchlist', watchlistSchema);
