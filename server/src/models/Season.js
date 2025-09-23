const mongoose = require('mongoose');

const seasonSchema = new mongoose.Schema({
  show: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show',
    required: true
  },
  seasonNumber: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    default: null
  },
  episodeCount: {
    type: Number,
    default: 0
  },
  releaseDate: {
    type: Date,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  posterImage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Compound index to ensure unique season numbers per show
seasonSchema.index({ show: 1, seasonNumber: 1 }, { unique: true });

module.exports = mongoose.model('Season', seasonSchema);
