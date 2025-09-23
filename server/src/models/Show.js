const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: null
  },
  genre: [{
    type: String
  }],
  tags: [{
    type: String
  }],
  releaseYear: {
    type: Number,
    default: null
  },
  language: {
    type: String,
    default: null
  },
  coverImage: {
    type: String,
    default: null
  },
  episodes: {
    type: Number,
    default: null
  },
  duration: {
    type: Number, // in minutes per episode
    default: null
  },
  status: {
    type: String,
    enum: ['ongoing', 'completed', 'hiatus', 'cancelled'],
    default: 'ongoing'
  },
  tmdbId: {
    type: Number,
    sparse: true
  },
  mediaType: {
    type: String,
    enum: ['movie', 'tv'],
    default: null
  },
  streamingServices: [{
    provider: {
      type: String,
      required: true // e.g., 'Netflix', 'Crunchyroll', 'Hulu'
    },
    providerId: {
      type: Number, // TMDB provider ID
      required: true
    },
    logoPath: {
      type: String // TMDB logo path
    },
    link: {
      type: String // Direct link to watch
    },
    availableIn: [{
      type: String // Country codes where available
    }],
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  streamingLinks: [{
    type: String
  }],
  seasons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season'
  }],
  lastStreamingUpdate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Show', showSchema);
