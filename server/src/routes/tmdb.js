const express = require('express');
const axios = require('axios');
const router = express.Router();

// TMDB API configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

// Validate TMDB API key
if (!TMDB_API_KEY) {
  console.error('FATAL ERROR: TMDB_API_KEY is not defined in environment variables. The application cannot start without it.');
  process.exit(1);
}

// @route   GET /api/tmdb/search
// @desc    Search TMDB for movies and TV shows
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { query, page = 1, type = 'multi' } = req.query;

    if (!query || query.trim() === '') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query parameter is required'
      });
    }

    // Determine the search endpoint based on type
    let searchEndpoint = '/search/multi';
    if (type === 'movie') {
      searchEndpoint = '/search/movie';
    } else if (type === 'tv') {
      searchEndpoint = '/search/tv';
    }

    // Make request to TMDB API
    const response = await axios.get(`${TMDB_BASE_URL}${searchEndpoint}`, {
      params: {
        api_key: TMDB_API_KEY,
        query: query.trim(),
        page: parseInt(page),
        include_adult: false,
        language: 'en-US'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('TMDB search error:', error.response?.data || error.message);

    if (error.response) {
      // TMDB API returned an error
      res.status(error.response.status).json({
        error: 'TMDB API Error',
        message: error.response.data?.status_message || 'Failed to search TMDB',
        status_code: error.response.data?.status_code
      });
    } else {
      // Network or other error
      res.status(500).json({
        error: 'Server Error',
        message: 'Failed to connect to TMDB API'
      });
    }
  }
});

// @route   GET /api/tmdb/popular/:type
// @desc    Get popular movies or TV shows
// @access  Public
router.get('/popular/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1 } = req.query;

    if (!['movie', 'tv'].includes(type)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Type must be either "movie" or "tv"'
      });
    }

    const response = await axios.get(`${TMDB_BASE_URL}/${type}/popular`, {
      params: {
        api_key: TMDB_API_KEY,
        page: parseInt(page),
        language: 'en-US'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('TMDB popular error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch popular content from TMDB'
    });
  }
});

// @route   GET /api/tmdb/trending
// @desc    Get trending content
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const { time_window = 'day', page = 1 } = req.query;

    if (!['day', 'week'].includes(time_window)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Time window must be either "day" or "week"'
      });
    }

    const response = await axios.get(`${TMDB_BASE_URL}/trending/all/${time_window}`, {
      params: {
        api_key: TMDB_API_KEY,
        page: parseInt(page),
        language: 'en-US'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('TMDB trending error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch trending content from TMDB'
    });
  }
});

// @route   GET /api/tmdb/:type/:id/watch/providers
// @desc    Get streaming availability for a movie or TV show
// @access  Public
router.get('/:type/:id/watch/providers', async (req, res) => {
  const { type, id } = req.params;

  if (!['movie', 'tv'].includes(type)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Type must be either "movie" or "tv"'
    });
  }

  // Retry logic for network errors
  const maxRetries = 3;
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get(`${TMDB_BASE_URL}/${type}/${id}/watch/providers`, {
        params: {
          api_key: TMDB_API_KEY
        },
        timeout: 10000 // 10 second timeout
      });

      // Transform the response to a more usable format
      const data = response.data.results || {};

      // Get US providers as primary, fallback to other regions
      const usProviders = data.US || data.CA || data.GB || Object.values(data)[0] || {};

      const streamingServices = [];

      // Process streaming providers
      if (usProviders.flatrate) {
        usProviders.flatrate.forEach(provider => {
          streamingServices.push({
            provider: provider.provider_name,
            providerId: provider.provider_id,
            logoPath: provider.logo_path,
            type: 'streaming',
            availableIn: Object.keys(data),
            // Use provider's direct link if available, else fallback to TMDB watch page link
            // Fix: Use provider's 'url' property for direct streaming link if available
            link: provider.url || provider.link || response.data.link
          });
        });
      }

      // Process rental providers
      if (usProviders.rent) {
        usProviders.rent.forEach(provider => {
          streamingServices.push({
            provider: provider.provider_name,
            providerId: provider.provider_id,
            logoPath: provider.logo_path,
            type: 'rental',
            availableIn: Object.keys(data),
            link: provider.url || provider.link || response.data.link
          });
        });
      }

      // Process purchase providers
      if (usProviders.buy) {
        usProviders.buy.forEach(provider => {
          streamingServices.push({
            provider: provider.provider_name,
            providerId: provider.provider_id,
            logoPath: provider.logo_path,
            type: 'purchase',
            availableIn: Object.keys(data),
            link: provider.url || provider.link || response.data.link
          });
        });
      }

      // Success - return the response
      return res.json({
        id: parseInt(id),
        type,
        streamingServices,
        link: response.data.link || `https://www.themoviedb.org/${type}/${id}/watch`, // TMDB watch page link or constructed URL
        raw: response.data
      });

    } catch (error) {
      console.error(`TMDB watch providers error (attempt ${attempt}/${maxRetries}):`, error.message);
      lastError = error;

      // Check for specific HTTP errors that shouldn't be retried
      if (error.response?.status === 404) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Streaming information not available for this title'
        });
      }

      if (error.response?.data?.status_code === 7) {
        // Invalid API key - return empty data instead of 500
        return res.json({
          id: parseInt(id),
          type,
          streamingServices: [],
          raw: { results: {} }
        });
      }

      // For network errors (ECONNRESET, ETIMEDOUT, etc.) or 5xx errors, retry
      const isRetryableError = !error.response ||
                               error.response.status >= 500 ||
                               error.code === 'ECONNRESET' ||
                               error.code === 'ETIMEDOUT' ||
                               error.code === 'ENOTFOUND';

      if (!isRetryableError || attempt === maxRetries) {
        // Don't retry or max retries reached
        break;
      }

      // Wait before retrying (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      console.log(`Retrying TMDB request in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // All retries failed
  console.error('TMDB watch providers failed after all retries:', lastError.message);

  // Return empty data instead of 500 error to prevent frontend crashes
  return res.json({
    id: parseInt(id),
    type,
    streamingServices: [],
    link: `https://www.themoviedb.org/${type}/${id}/watch`,
    raw: { results: {} },
    error: 'Failed to fetch streaming data after retries'
  });
});

// @route   GET /api/tmdb/:type/:id
// @desc    Get details for a movie or TV show
// @access  Public
router.get('/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;

    if (!['movie', 'tv'].includes(type)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Type must be either "movie" or "tv"'
      });
    }

    const response = await axios.get(`${TMDB_BASE_URL}/${type}/${id}`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('TMDB details error:', error.response?.data || error.message);

    if (error.response?.status === 404) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Content not found'
      });
    }

    if (error.response?.data?.status_code === 7) {
      // Invalid API key - return empty data instead of 500
      return res.status(404).json({
        error: 'Not Found',
        message: 'Content not found'
      });
    }

    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch content details from TMDB'
    });
  }
});

// @route   GET /api/tmdb/watch/providers
// @desc    Get list of all available streaming providers
// @access  Public
router.get('/watch/providers', async (req, res) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/watch/providers/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        watch_region: 'US'
      }
    });

    const providers = response.data.results || [];

    res.json({
      providers: providers.map(provider => ({
        id: provider.provider_id,
        name: provider.provider_name,
        logoPath: provider.logo_path,
        displayPriorities: provider.display_priorities
      }))
    });
  } catch (error) {
    console.error('TMDB providers list error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch streaming providers from TMDB'
    });
  }
});

module.exports = router;
