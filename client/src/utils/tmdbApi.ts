const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || '83a743ab1e691048a226c2ca476bf86a'
const TMDB_BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE_URL = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p'

// Validate required environment variables
if (!TMDB_API_KEY) {
  throw new Error('VITE_TMDB_API_KEY is not defined. Please set it in your environment variables.')
}
if (!TMDB_BASE_URL) {
  throw new Error('VITE_TMDB_BASE_URL is not defined. Please set it in your environment variables.')
}
if (!TMDB_IMAGE_BASE_URL) {
  throw new Error('VITE_TMDB_IMAGE_BASE_URL is not defined. Please set it in your environment variables.')
}

export interface TMDBShow {
  id: number
  title?: string
  name?: string
  original_title?: string
  original_name?: string
  overview: string
  poster_path: string
  backdrop_path?: string
  vote_average: number
  vote_count: number
  popularity: number
  release_date?: string
  first_air_date?: string
  media_type: 'movie' | 'tv'
  genre_ids: number[]
  adult: boolean
  video?: boolean
}

export interface TMDBShowDetails extends TMDBShow {
  genres: Array<{ id: number; name: string }>
  runtime?: number
  episode_run_time?: number[]
  number_of_seasons?: number
  number_of_episodes?: number
  status: string
  production_companies: Array<{ id: number; name: string; logo_path?: string }>
  production_countries: Array<{ iso_3166_1: string; name: string }>
  spoken_languages: Array<{ iso_639_1: string; name: string }>
  budget?: number
  revenue?: number
  homepage?: string
  imdb_id?: string
  external_ids?: {
    imdb_id?: string
    facebook_id?: string
    instagram_id?: string
    twitter_id?: string
  }
}

export interface TMDBSearchResponse {
  page: number
  results: TMDBShow[]
  total_pages: number
  total_results: number
}

export interface TMDBGenre {
  id: number
  name: string
}

export interface TMDBGenresResponse {
  genres: TMDBGenre[]
}

export interface TMDBWatchProvider {
  display_priority: number
  logo_path: string
  provider_id: number
  provider_name: string
}

export interface TMDBWatchProviders {
  link: string
  flatrate?: TMDBWatchProvider[]
  rent?: TMDBWatchProvider[]
  buy?: TMDBWatchProvider[]
  ads?: TMDBWatchProvider[]
}

export interface TMDBWatchProvidersResponse {
  id: number
  results: {
    [countryCode: string]: TMDBWatchProviders
  }
}

class TMDBApi {
  private async request<T>(endpoint: string, params: Record<string, any> = {}): Promise<T> {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
    url.searchParams.append('api_key', TMDB_API_KEY)
    url.searchParams.append('language', 'en-US')
    
    // Add additional parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, value.toString())
      }
    })

    try {
      const response = await fetch(url.toString())
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`)
      }
      return await response.json()
    } catch (error) {
      console.error('TMDB API request failed:', error)
      throw error
    }
  }

  // Search for movies and TV shows
  async searchMulti(query: string, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/search/multi', {
      query,
      page,
      include_adult: false
    })
  }

  // Search for movies only
  async searchMovies(query: string, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/search/movie', {
      query,
      page,
      include_adult: false
    })
  }

  // Search for TV shows only
  async searchTVShows(query: string, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/search/tv', {
      query,
      page,
      include_adult: false
    })
  }

  // Get popular movies
  async getPopularMovies(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/movie/popular', { page })
  }

  // Get popular TV shows
  async getPopularTVShows(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/tv/popular', { page })
  }

  // Get top rated movies
  async getTopRatedMovies(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/movie/top_rated', { page })
  }

  // Get top rated TV shows
  async getTopRatedTVShows(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/tv/top_rated', { page })
  }

  // Get upcoming movies
  async getUpcomingMovies(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/movie/upcoming', { page })
  }

  // Get movies in theaters
  async getMoviesInTheaters(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/movie/now_playing', { page })
  }

  // Get TV shows airing today
  async getTVAiringToday(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/tv/airing_today', { page })
  }

  // Get TV shows on the air
  async getTVOnTheAir(page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/tv/on_the_air', { page })
  }

  // Get movie details
  async getMovieDetails(movieId: number): Promise<TMDBShowDetails> {
    return this.request<TMDBShowDetails>(`/movie/${movieId}`)
  }

  // Get TV show details
  async getTVShowDetails(tvId: number): Promise<TMDBShowDetails> {
    return this.request<TMDBShowDetails>(`/tv/${tvId}`)
  }

  // Get movie recommendations
  async getMovieRecommendations(movieId: number, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>(`/movie/${movieId}/recommendations`, { page })
  }

  // Get TV show recommendations
  async getTVShowRecommendations(tvId: number, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>(`/tv/${tvId}/recommendations`, { page })
  }

  // Get movies by genre
  async getMoviesByGenre(genreId: number, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/discover/movie', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc'
    })
  }

  // Get TV shows by genre
  async getTVShowsByGenre(genreId: number, page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>('/discover/tv', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc'
    })
  }

  // Get movie genres
  async getMovieGenres(): Promise<TMDBGenresResponse> {
    return this.request<TMDBGenresResponse>('/genre/movie/list')
  }

  // Get TV show genres
  async getTVShowGenres(): Promise<TMDBGenresResponse> {
    return this.request<TMDBGenresResponse>('/genre/tv/list')
  }

  // Get trending shows (movies and TV shows)
  async getTrending(timeWindow: 'day' | 'week' = 'day', page: number = 1): Promise<TMDBSearchResponse> {
    return this.request<TMDBSearchResponse>(`/trending/all/${timeWindow}`, { page })
  }

  // Get movie watch providers
  async getMovieWatchProviders(movieId: number): Promise<TMDBWatchProvidersResponse> {
    return this.request<TMDBWatchProvidersResponse>(`/movie/${movieId}/watch/providers`)
  }

  // Get TV show watch providers
  async getTVWatchProviders(tvId: number): Promise<TMDBWatchProvidersResponse> {
    return this.request<TMDBWatchProvidersResponse>(`/tv/${tvId}/watch/providers`)
  }

  // Utility function to get full image URL
  getImageUrl(path: string, size: string = 'w500'): string {
    if (!path) return ''
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`
  }

  // Utility function to get poster URL
  getPosterUrl(path: string, size: string = 'w500'): string {
    return this.getImageUrl(path, size)
  }

  // Utility function to get backdrop URL
  getBackdropUrl(path: string, size: string = 'w1280'): string {
    return this.getImageUrl(path, size)
  }

  // Utility function to get profile URL
  getProfileUrl(path: string, size: string = 'w185'): string {
    return this.getImageUrl(path, size)
  }
}

export default new TMDBApi()

