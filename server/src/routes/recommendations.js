const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Watchlist = require('../models/Watchlist');
const Rating = require('../models/Rating');
const Review = require('../models/Review');

const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

if (!TMDB_API_KEY) {
  console.warn('TMDB_API_KEY is not set. Recommendations will fail without it.');
}

async function fetchTMDBGenres(type) {
  try {
    const url = `${TMDB_BASE_URL}/genre/${type}/list`;
    const { data } = await axios.get(url, { params: { api_key: TMDB_API_KEY, language: 'en-US' } });
    const byId = new Map();
    const byName = new Map();
    (data.genres || []).forEach(g => {
      byId.set(g.id, g.name);
      byName.set(g.name.toLowerCase(), g.id);
    });
    return { byId, byName };
  } catch (e) {
    console.error('Failed to fetch TMDB genres:', e.response?.data || e.message);
    return { byId: new Map(), byName: new Map() };
  }
}

function normalizeGenreIds(input, byName) {
  // Accept array of ids or names
  if (!Array.isArray(input)) return [];
  const result = [];
  input.forEach(v => {
    if (typeof v === 'number') result.push(v);
    else if (typeof v === 'string') {
      const name = v.trim().toLowerCase();
      const id = byName.get(name);
      if (id) result.push(id);
    }
  });
  // Deduplicate
  return Array.from(new Set(result));
}

function dedupeByMediaAndId(items) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const mt = it.media_type || (it.title ? 'movie' : 'tv');
    const key = `${mt}:${it.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ ...it, media_type: mt });
    }
  }
  return out;
}

// GET /api/recommendations/user-behavior
// Private: requires auth
// Returns user behavior data for enhanced recommendations
router.get('/user-behavior', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's ratings
    const ratings = await Rating.find({ userId });
    const ratedShows = ratings.map(r => ({
      itemId: r.itemId,
      rating: r.rating,
      createdAt: r.createdAt
    }));

    // Get user's reviews
    const reviews = await Review.find({ userId });
    const reviewedShows = reviews.map(r => ({
      showId: r.showId,
      rating: r.rating,
      createdAt: r.createdAt
    }));

    // Get watchlist items
    const watchlist = await Watchlist.find({ userId }).populate('showId', 'tmdbId mediaType');
    const watchlistShows = watchlist.map(w => ({
      tmdbId: w.showId?.tmdbId,
      mediaType: w.showId?.mediaType,
      status: w.status,
      createdAt: w.createdAt
    }));

    res.json({
      success: true,
      data: {
        ratings: ratedShows,
        reviews: reviewedShows,
        watchlist: watchlistShows
      }
    });
  } catch (error) {
    console.error('User behavior error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET /api/recommendations
// Private: requires auth
// Returns a list of TMDB-like results personalized by user preferences and filtered by watchlist
router.get('/', auth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 50);

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Not found', message: 'User not found' });

    const prefs = user.preferences || {};
    // Expected optional preference shape:
    // {
    //   favoriteGenres: number[] | string[], // TMDB genre ids or names
    //   avoidGenres: number[] | string[],
    //   mediaTypes: ('movie'|'tv')[],
    //   language: 'en'|'ja'|...
    // }
    const mediaTypes = Array.isArray(prefs.mediaTypes) && prefs.mediaTypes.length > 0 ? prefs.mediaTypes : ['movie', 'tv'];
    const language = typeof prefs.language === 'string' && prefs.language ? prefs.language : 'en-US';

    // Load genre dictionaries
    const [movieGenres, tvGenres] = await Promise.all([
      fetchTMDBGenres('movie'),
      fetchTMDBGenres('tv')
    ]);

    const favMovieGenreIds = normalizeGenreIds(prefs.favoriteGenres || [], movieGenres.byName);
    const favTVGenreIds = normalizeGenreIds(prefs.favoriteGenres || [], tvGenres.byName);
    const avoidMovieGenreIds = normalizeGenreIds(prefs.avoidGenres || [], movieGenres.byName);
    const avoidTVGenreIds = normalizeGenreIds(prefs.avoidGenres || [], tvGenres.byName);

    // Build watchlist exclusion sets by tmdb id
    const watchlist = await Watchlist.find({ userId: req.user.id }).populate('showId', 'tmdbId mediaType');
    const excludedMovieIds = new Set();
    const excludedTVIds = new Set();
    for (const w of watchlist) {
      if (w.showId && typeof w.showId.tmdbId === 'number') {
        const mt = w.showId.mediaType || (w.showId.episodes ? 'tv' : 'movie');
        if (mt === 'movie') excludedMovieIds.add(w.showId.tmdbId);
        else if (mt === 'tv') excludedTVIds.add(w.showId.tmdbId);
      }
    }

    // Get user behavior data for enhanced recommendations
    const ratings = await Rating.find({ userId: req.user.id });
    const reviews = await Review.find({ userId: req.user.id });

    // Analyze user preferences from behavior
    const userGenres = new Map();
    const userLanguages = new Map();

    // Process ratings and reviews for genre/language analysis
    [...ratings, ...reviews].forEach(item => {
      if (item.show && typeof item.rating === 'number' && item.rating >= 7) { // Only consider highly rated items
        // Note: In a real implementation, you'd fetch genre data from TMDB for each show
        // For now, we'll rely on explicit preferences
      }
    });

    const discoverRequests = [];
    if (mediaTypes.includes('movie')) {
      const params = {
        api_key: TMDB_API_KEY,
        language,
        include_adult: false,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 200,
      };
      if (favMovieGenreIds.length) params['with_genres'] = favMovieGenreIds.join(',');
      if (avoidMovieGenreIds.length) params['without_genres'] = avoidMovieGenreIds.join(',');
      discoverRequests.push(
        axios.get(`${TMDB_BASE_URL}/discover/movie`, { params }).then(r => ({ type: 'movie', data: r.data }))
      );
    }
    if (mediaTypes.includes('tv')) {
      const params = {
        api_key: TMDB_API_KEY,
        language,
        include_adult: false,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 200,
      };
      if (favTVGenreIds.length) params['with_genres'] = favTVGenreIds.join(',');
      if (avoidTVGenreIds.length) params['without_genres'] = avoidTVGenreIds.join(',');
      discoverRequests.push(
        axios.get(`${TMDB_BASE_URL}/discover/tv`, { params }).then(r => ({ type: 'tv', data: r.data }))
      );
    }

    let combined = [];
    if (discoverRequests.length) {
      const responses = await Promise.allSettled(discoverRequests);
      for (const resp of responses) {
        if (resp.status === 'fulfilled') {
          const type = resp.value.type;
          const results = (resp.value.data?.results || []).map(item => ({ ...item, media_type: type }));
          combined = combined.concat(results);
        }
      }
    }

    // Fallback to trending if nothing from discover
    if (!combined.length) {
      try {
        const { data } = await axios.get(`${TMDB_BASE_URL}/trending/all/day`, {
          params: { api_key: TMDB_API_KEY, language }
        });
        combined = (data.results || []);
      } catch (e) {
        console.error('Trending fallback failed:', e.response?.data || e.message);
      }
    }

    // Dedupe and filter by watchlist exclusions
    combined = dedupeByMediaAndId(combined).filter(item => {
      if (item.media_type === 'movie') return !excludedMovieIds.has(item.id);
      if (item.media_type === 'tv') return !excludedTVIds.has(item.id);
      return true;
    });

    // Sort by a blended score: vote_average * log10(vote_count+1) + popularity weight
    combined.sort((a, b) => {
      const sa = (a.vote_average || 0) * Math.log10((a.vote_count || 0) + 1) + (a.popularity || 0) * 0.1;
      const sb = (b.vote_average || 0) * Math.log10((b.vote_count || 0) + 1) + (b.popularity || 0) * 0.1;
      return sb - sa;
    });

    res.json({ success: true, results: combined.slice(0, limit) });
  } catch (error) {
    console.error('Recommendations error:', error.response?.data || error.message);
    res.status(500).json({ success: false, error: 'Server error', message: 'Failed to generate recommendations' });
  }
});

// GET /api/recommendations/ai
// Private: requires auth
// Returns AI-generated recommendations (currently uses same logic as general recommendations)
router.get('/ai', auth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 50);

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Not found', message: 'User not found' });

    const prefs = user.preferences || {};
    const mediaTypes = Array.isArray(prefs.mediaTypes) && prefs.mediaTypes.length > 0 ? prefs.mediaTypes : ['movie', 'tv'];
    const language = typeof prefs.language === 'string' && prefs.language ? prefs.language : 'en-US';

    // Load genre dictionaries
    const [movieGenres, tvGenres] = await Promise.all([
      fetchTMDBGenres('movie'),
      fetchTMDBGenres('tv')
    ]);

    const favMovieGenreIds = normalizeGenreIds(prefs.favoriteGenres || [], movieGenres.byName);
    const favTVGenreIds = normalizeGenreIds(prefs.favoriteGenres || [], tvGenres.byName);
    const avoidMovieGenreIds = normalizeGenreIds(prefs.avoidGenres || [], movieGenres.byName);
    const avoidTVGenreIds = normalizeGenreIds(prefs.avoidGenres || [], tvGenres.byName);

    // Build watchlist exclusion sets by tmdb id
    const watchlist = await Watchlist.find({ userId: req.user.id }).populate('showId', 'tmdbId mediaType');
    const excludedMovieIds = new Set();
    const excludedTVIds = new Set();
    for (const w of watchlist) {
      if (w.showId && typeof w.showId.tmdbId === 'number') {
        const mt = w.showId.mediaType || (w.showId.episodes ? 'tv' : 'movie');
        if (mt === 'movie') excludedMovieIds.add(w.showId.tmdbId);
        else if (mt === 'tv') excludedTVIds.add(w.showId.tmdbId);
      }
    }

    const discoverRequests = [];
    if (mediaTypes.includes('movie')) {
      const params = {
        api_key: TMDB_API_KEY,
        language,
        include_adult: false,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 200,
      };
      if (favMovieGenreIds.length) params['with_genres'] = favMovieGenreIds.join(',');
      if (avoidMovieGenreIds.length) params['without_genres'] = avoidMovieGenreIds.join(',');
      discoverRequests.push(
        axios.get(`${TMDB_BASE_URL}/discover/movie`, { params }).then(r => ({ type: 'movie', data: r.data }))
      );
    }
    if (mediaTypes.includes('tv')) {
      const params = {
        api_key: TMDB_API_KEY,
        language,
        include_adult: false,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 200,
      };
      if (favTVGenreIds.length) params['with_genres'] = favTVGenreIds.join(',');
      if (avoidTVGenreIds.length) params['without_genres'] = avoidTVGenreIds.join(',');
      discoverRequests.push(
        axios.get(`${TMDB_BASE_URL}/discover/tv`, { params }).then(r => ({ type: 'tv', data: r.data }))
      );
    }

    let combined = [];
    if (discoverRequests.length) {
      const responses = await Promise.allSettled(discoverRequests);
      for (const resp of responses) {
        if (resp.status === 'fulfilled') {
          const type = resp.value.type;
          const results = (resp.value.data?.results || []).map(item => ({ ...item, media_type: type }));
          combined = combined.concat(results);
        }
      }
    }

    // Fallback to trending if nothing from discover
    if (!combined.length) {
      try {
        const { data } = await axios.get(`${TMDB_BASE_URL}/trending/all/day`, {
          params: { api_key: TMDB_API_KEY, language }
        });
        combined = (data.results || []);
      } catch (e) {
        console.error('Trending fallback failed:', e.response?.data || e.message);
      }
    }

    // Dedupe and filter by watchlist exclusions
    combined = dedupeByMediaAndId(combined).filter(item => {
      if (item.media_type === 'movie') return !excludedMovieIds.has(item.id);
      if (item.media_type === 'tv') return !excludedTVIds.has(item.id);
      return true;
    });

    // Sort by a blended score: vote_average * log10(vote_count+1) + popularity weight
    combined.sort((a, b) => {
      const sa = (a.vote_average || 0) * Math.log10((a.vote_count || 0) + 1) + (a.popularity || 0) * 0.1;
      const sb = (b.vote_average || 0) * Math.log10((b.vote_count || 0) + 1) + (b.popularity || 0) * 0.1;
      return sb - sa;
    });

    res.json({ success: true, results: combined.slice(0, limit) });
  } catch (error) {
    console.error('AI Recommendations error:', error.response?.data || error.message);
    res.status(500).json({ success: false, error: 'Server error', message: 'Failed to generate AI recommendations' });
  }
});

module.exports = router;
