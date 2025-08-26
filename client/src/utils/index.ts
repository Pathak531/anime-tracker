// API Services
export { default as api } from './api'
export { default as authApi } from './authApi'
export { default as showsApi } from './showsApi'
export { default as watchlistApi } from './watchlistApi'
export { default as tmdbApi } from './tmdbApi'

// Types
export type {
  User,
  LoginData,
  RegisterData,
  AuthResponse,
  ApiResponse
} from './authApi'

export type {
  Show,
  ShowSearchParams,
  ShowSearchResponse
} from './showsApi'

export type {
  WatchlistItem,
  AddToWatchlistData,
  UpdateWatchlistData,
  WatchlistStats
} from './watchlistApi'

export type {
  TMDBShow,
  TMDBShowDetails,
  TMDBSearchResponse,
  TMDBGenre,
  TMDBGenresResponse
} from './tmdbApi'
