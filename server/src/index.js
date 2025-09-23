const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const path = require('path');
const logger = require('./utils/logger');
require('dotenv').config({ path: path.resolve(__dirname, '../env.local') });

const app = express();
const PORT = 4000;

// Debug: Log JWT_SECRET to verify it's loaded correctly
logger.info('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'YES' : 'NO');
logger.info('JWT_SECRET value:', process.env.JWT_SECRET ? process.env.JWT_SECRET.substring(0, 10) + '...' : 'NOT SET');

// Middleware
app.use(cors({
  origin: true, // allow all origins
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Serve favicon with proper cache control to avoid network errors
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, '../../client/public/favicon.ico'), {
    headers: {
      'Cache-Control': 'public, max-age=86400' // cache for 1 day
    }
  }, (err) => {
    if (err) {
      console.error('Error sending favicon:', err);
      res.status(err.status).end();
    }
  });
});

// Global error handler middleware to catch unhandled errors and improve error responses
app.use((err, req, res, next) => {
  logger.error(`Unhandled error on ${req.method} ${req.path}:`, err);
  res.status(500).json({ message: 'Internal server error' });
});

const announcementsRouter = require('./routes/announcements');
const pingRouter = require('./routes/ping');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/shows', require('./routes/shows'));
app.use('/api/clubs', require('./routes/clubs'));
app.use('/api/discussions', require('./routes/discussions'));
app.use('/api/polls', require('./routes/polls'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/watchlist', require('./routes/watchlist'));
app.use('/api/tmdb', require('./routes/tmdb'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/follows', require('./routes/follows'));
app.use('/api/analytics', require('./routes/analytics')); // Assuming this is separate
app.use('/api/admin', require('./routes/admin')); // Consolidate all admin routes into a single file

// Add ping route
app.use('/api/ping', pingRouter);

// Add announcements route
app.use('/api/announcements', announcementsRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Anime Tracker API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      shows: '/api/shows',
      clubs: '/api/clubs',
      discussions: '/api/discussions',
      polls: '/api/polls',
      reviews: '/api/reviews',
      ratings: '/api/ratings',
      watchlist: '/api/watchlist',
      tmdb: '/api/tmdb',
      reminders: '/api/reminders'
    },
    health: '/health',
    timestamp: new Date()
  });
});

// Health check endpoints
app.get('/health', (req, res) => {
  console.log('Health check called on /health');
  res.json({
    status: 'ok',
    server: 'running',
    timestamp: new Date()
  });
});

app.get('/api/health', (req, res) => {
  console.log('Health check called on /api/health');
  res.json({
    status: 'ok',
    server: 'running',
    timestamp: new Date()
  });
});

// Export app for testing
module.exports = app;

// Start server
if (process.env.NODE_ENV !== 'test') {
  // MongoDB connection with better error handling and retry logic
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker', {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    retryWrites: true
  })
  .then(() => {
    logger.info('MongoDB connected successfully');
    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`Server running on http://localhost:${PORT}`);
    });
  }).catch(err => {
    logger.error('MongoDB connection error:', err);
    process.exit(1);
  });
}
