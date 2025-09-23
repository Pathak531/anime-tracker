import { useQuery } from '@tanstack/react-query'
import tmdbApi from '../utils/tmdbApi'

// Search hooks
export function useTMDBSearch(query: string, page: number = 1) {
  return useQuery(
    ['tmdb', 'search', query, page],
    () => tmdbApi.searchMulti(query, page),
    {
      enabled: !!query.trim(),
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

export function useTMDBSearchMovies(query: string, page: number = 1) {
  return useQuery(
    ['tmdb', 'search', 'movies', query, page],
    () => tmdbApi.searchMovies(query, page),
    {
      enabled: !!query.trim(),
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

export function useTMDBSearchTVShows(query: string, page: number = 1) {
  return useQuery(
    ['tmdb', 'search', 'tv', query, page],
    () => tmdbApi.searchTVShows(query, page),
    {
      enabled: !!query.trim(),
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

// Popular content hooks
export function useTMDBPopularMovies(page: number = 1) {
  return useQuery(
    ['tmdb', 'popular', 'movies', page],
    () => tmdbApi.getPopularMovies(page),
    {
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

export function useTMDBPopularTVShows(page: number = 1) {
  return useQuery(
    ['tmdb', 'popular', 'tv', page],
    () => tmdbApi.getPopularTVShows(page),
    {
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

// Top rated content hooks
export function useTMDBTopRatedMovies(page: number = 1) {
  return useQuery(
    ['tmdb', 'top-rated', 'movies', page],
    () => tmdbApi.getTopRatedMovies(page),
    {
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  )
}

export function useTMDBTopRatedTVShows(page: number = 1) {
  return useQuery(
    ['tmdb', 'top-rated', 'tv', page],
    () => tmdbApi.getTopRatedTVShows(page),
    {
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  )
}

// Trending content hooks
export function useTMDBTrending(timeWindow: 'day' | 'week' = 'day', page: number = 1) {
  return useQuery(
    ['tmdb', 'trending', timeWindow, page],
    () => tmdbApi.getTrending(timeWindow, page),
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}

// Upcoming and current content hooks
export function useTMDBUpcomingMovies(page: number = 1) {
  return useQuery(
    ['tmdb', 'upcoming', 'movies', page],
    () => tmdbApi.getUpcomingMovies(page),
    {
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

export function useTMDBMoviesInTheaters(page: number = 1) {
  return useQuery(
    ['tmdb', 'in-theaters', 'movies', page],
    () => tmdbApi.getMoviesInTheaters(page),
    {
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

export function useTMDBTVAiringToday(page: number = 1) {
  return useQuery(
    ['tmdb', 'airing-today', 'tv', page],
    () => tmdbApi.getTVAiringToday(page),
    {
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

export function useTMDBTVOnTheAir(page: number = 1) {
  return useQuery(
    ['tmdb', 'on-the-air', 'tv', page],
    () => tmdbApi.getTVOnTheAir(page),
    {
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

// Detail hooks
export function useTMDBMovieDetails(movieId: number) {
  return useQuery(
    ['tmdb', 'movie', 'details', movieId],
    () => tmdbApi.getMovieDetails(movieId),
    {
      enabled: !!movieId,
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  )
}

export function useTMDBTVShowDetails(tvId: number) {
  return useQuery(
    ['tmdb', 'tv', 'details', tvId],
    () => tmdbApi.getTVShowDetails(tvId),
    {
      enabled: !!tvId,
      staleTime: 30 * 60 * 1000, // 30 minutes
    }
  )
}

// Recommendation hooks
export function useTMDBMovieRecommendations(movieId: number, page: number = 1) {
  return useQuery(
    ['tmdb', 'movie', 'recommendations', movieId, page],
    () => tmdbApi.getMovieRecommendations(movieId, page),
    {
      enabled: !!movieId,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

export function useTMDBTVShowRecommendations(tvId: number, page: number = 1) {
  return useQuery(
    ['tmdb', 'tv', 'recommendations', tvId, page],
    () => tmdbApi.getTVShowRecommendations(tvId, page),
    {
      enabled: !!tvId,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

// Genre hooks
export function useTMDBMovieGenres() {
  return useQuery(
    ['tmdb', 'genres', 'movies'],
    () => tmdbApi.getMovieGenres(),
    {
      staleTime: 24 * 60 * 60 * 1000, // 24 hours
    }
  )
}

export function useTMDBTVShowGenres() {
  return useQuery(
    ['tmdb', 'genres', 'tv'],
    () => tmdbApi.getTVShowGenres(),
    {
      staleTime: 24 * 60 * 60 * 1000, // 24 hours
    }
  )
}

// Genre-based content hooks
export function useTMDBMoviesByGenre(genreId: number, page: number = 1) {
  return useQuery(
    ['tmdb', 'movies', 'genre', genreId, page],
    () => tmdbApi.getMoviesByGenre(genreId, page),
    {
      enabled: !!genreId,
      keepPreviousData: true,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

export function useTMDBTVShowsByGenre(genreId: number, page: number = 1) {
  return useQuery(
    ['tmdb', 'tv', 'genre', genreId, page],
    () => tmdbApi.getTVShowsByGenre(genreId, page),
    {
      enabled: !!genreId,
      keepPreviousData: true,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

// Watch providers hooks
export function useTMDBMovieWatchProviders(movieId: number) {
  return useQuery(
    ['tmdb', 'movie', 'watch-providers', movieId],
    () => tmdbApi.getMovieWatchProviders(movieId),
    {
      enabled: !!movieId,
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

export function useTMDBTVWatchProviders(tvId: number) {
  return useQuery(
    ['tmdb', 'tv', 'watch-providers', tvId],
    () => tmdbApi.getTVWatchProviders(tvId),
    {
      enabled: !!tvId,
      staleTime: 60 * 60 * 1000, // 1 hour
    }
  )
}

