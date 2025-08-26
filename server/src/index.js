const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORTS = [4000, 4001, 4002, 4003, 5000]; // Multiple port options

// MongoDB connection with better error handling and retry logic
mongoose.connect('mongodb://127.0.0.1:27017/anime-tracker', {
  autoIndex: true,
  serverSelectionTimeoutMS: 5000,
  retryWrites: true
})
.then(() => console.log('✓ MongoDB connected successfully'))
.catch(err => {
  console.error('✗ MongoDB connection error:', err);
  process.exit(1);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    server: 'running',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date()
  });
});

// Start server with port fallback
const startServer = async () => {
  for (const PORT of PORTS) {
    try {
      await new Promise((resolve, reject) => {
        const server = app.listen(PORT, () => {
          console.log(`✓ Server running on http://localhost:${PORT}`);
          resolve();
        });

        server.on('error', (err) => {
          if (err.code === 'EADDRINUSE') {
            console.log(`Port ${PORT} is busy, trying next port...`);
            reject(err);
          } else {
            console.error(`✗ Server error:`, err);
            reject(err);
          }
        });
      });
      // If successful, exit the loop
      return;
    } catch (error) {
      if (PORT === PORTS[PORTS.length - 1]) {
        console.error('✗ All ports are in use. Please free up a port or specify a different port range.');
        process.exit(1);
      }
      // Continue to next port
      continue;
    }
  }
};

startServer();