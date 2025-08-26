// Authentication hooks
export { useAuth } from './useAuth'
export { useCurrentUser, useUpdateProfile, useRefreshToken } from './useUser'

// Shows hooks
export {
  useShows,
  useShow,
  usePopularShows,
  useShowsByGenre,
  useShowsBySeason,
  useRecommendations
} from './useShows'

// Watchlist hooks
export {
  useWatchlist,
  useWatchlistStats,
  useWatchlistByStatus,
  useAddToWatchlist,
  useUpdateWatchlistItem,
  useRemoveFromWatchlist,
  useMarkEpisodeWatched,
  useSearchWatchlist
} from './useWatchlist'

// Theme hook
export { useTheme } from './useTheme'

// TMDB hooks
export * from './useTMDB'
