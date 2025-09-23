import { useState, useCallback } from 'react'
import { Search, Star, Play, Plus, Calendar, Clock, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAddToWatchlist } from '../hooks'
import {
  useTMDBSearch,
  useTMDBSearchMovies,
  useTMDBSearchTVShows,
  useTMDBPopularMovies,
  useTMDBPopularTVShows,
  useTMDBTrending,
  useTMDBMovieGenres,
  useTMDBTVShowGenres
} from '../hooks/useTMDB'
import { useAIRecommendations } from '../hooks/useRecommendations'
import { useAuth } from '../hooks/useAuth'
import { TMDBShow, TMDBWatchProviders, TMDBGenre } from '../utils/tmdbApi'

// TMDB Show Card Component
function TMDBShowCard({ show, onAddToWatchlist }: { show: TMDBShow; onAddToWatchlist: (showId: number, mediaType: 'movie' | 'tv') => void }) {
  const navigate = useNavigate()
  const title = show.title || show.name || 'Unknown Title'
  const releaseDate = show.release_date || show.first_air_date
  const year = releaseDate ? new Date(releaseDate).getFullYear() : 'Unknown'
  const mediaType = show.media_type || (show.title ? 'movie' : 'tv')

  // Lazy-load watch providers on hover to keep UI snappy
  const handleCardClick = () => {
    // Use navigate for client-side routing
    navigate(`/shows/${mediaType}/${show.id}`)
  }

  const [providers, setProviders] = useState<TMDBWatchProviders | null>(null)
  const [providersUrl, setProvidersUrl] = useState<string | null>(null)
  const [providersLoading, setProvidersLoading] = useState(false)

  const prefetchProviders = useCallback(async () => {
    if (providers || providersLoading) return;
    setProvidersLoading(true);
    try {
      const tmdb = await import('../utils/tmdbApi');
      const resp =
        mediaType === 'movie'
          ? await tmdb.default.getMovieWatchProviders(show.id)
          : await tmdb.default.getTVWatchProviders(show.id);
      const results = resp?.results || {};
      // Prioritize US providers, but fall back to the first available country
      const usProviders = results['US'];
      const firstAvailableProvider = Object.keys(results).length > 0 ? results[Object.keys(results)[0]] : undefined;
      const providerData = usProviders || firstAvailableProvider;
      setProviders(providerData || null);
      setProvidersUrl(providerData?.link || null);
    } catch (e) {
      console.error('Failed to fetch watch providers', e);
    } finally {
      setProvidersLoading(false);
    }
  }, [show.id, mediaType, providers, providersLoading]);

  // Streaming providers after lazy fetch
  const streamingProviders = providers?.flatrate || []

  // Reminder logic
  const [reminderSet, setReminderSet] = useState(false);
  const handleSetReminder = async () => {
    try {
      // Determine a schedule time: use release_date/first_air_date if in the future, else +24h
      const dateStr = show.release_date || show.first_air_date;
      const now = new Date();
      let scheduledAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      if (dateStr) {
        const parsed = new Date(dateStr);
        if (!isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
          // Set to 09:00 local time on that date for better UX
          parsed.setHours(9, 0, 0, 0);
          scheduledAt = parsed;
        }
      }

      // Lazy import to avoid circular deps and only when needed
      const { createReminder } = await import('../utils/remindersApi');
      await createReminder({
        scheduledAt: scheduledAt.toISOString(),
        channel: 'email',
        label: 'Episode/Season Reminder',
        tmdb: {
          id: show.id,
          mediaType: mediaType as 'movie' | 'tv',
          title,
        },
      });

      setReminderSet(true);
      alert('Reminder scheduled successfully. You will receive an email when it is due.');
    } catch (e) {
      console.error('Failed to set reminder', e);
      alert('Failed to set reminder. Please try again later.');
    }
  };

  return (
    <div className="group space-y-3 cursor-pointer" onMouseEnter={prefetchProviders} onClick={handleCardClick}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
        <img
          src={show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : '/placeholder-poster.jpg'}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = '/placeholder-poster.jpg'
          }}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/70 text-white px-2 py-1 rounded text-sm">
          <Star className="w-4 h-4 fill-current" />
          <span>{typeof show.vote_average === 'number' ? show.vote_average.toFixed(1) : 'N/A'}</span>
        </div>
        <div className="absolute bottom-2 left-2 right-2 flex gap-2">
          {streamingProviders.length > 0 ? (
            <div className="flex-1 flex gap-1 overflow-hidden">
              {streamingProviders.slice(0, 3).map((provider) => (
                <a
                key={provider.provider_id}
                href={providersUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium hover:bg-primary/90 transition-colors flex items-center gap-1"
                title={`Watch on ${provider.provider_name}`}
                >
                  <img
                    src={`https://image.tmdb.org/t/p/w45${provider.logo_path}`}
                    alt={provider.provider_name}
                    className="w-4 h-4 rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
              {streamingProviders.length > 3 && (
                <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                  +{streamingProviders.length - 3}
                </span>
              )}
            </div>
          ) : (
            <button className="flex-1 bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-medium hover:bg-primary/90 transition-colors">
              <Play className="w-4 h-4 inline mr-1" />
              Watch
            </button>
          )}
          <button
            onClick={() => onAddToWatchlist(show.id, mediaType)}
            className="bg-secondary text-secondary-foreground px-3 py-1 rounded text-sm font-medium hover:bg-secondary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleSetReminder}
            className={`bg-green-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-green-700 transition-colors ${reminderSet ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={reminderSet}
          >
            <Calendar className="w-4 h-4 inline mr-1" />
            {reminderSet ? 'Reminder Set' : 'Set Reminder'}
          </button>
        </div>
      </div>
      
      <div className="space-y-2">
        <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
          {title}
        </h3>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{year}</span>
          <span className="capitalize">{mediaType}</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {typeof show.popularity === 'number' ? show.popularity.toFixed(0) : 'N/A'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {show.overview}
        </p>
      </div>
    </div>
  )
}

export default function Shows() {
  const { isAuthenticated } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')
  const [searchParams, setSearchParams] = useState({
    query: '',
    type: 'multi' as 'multi' | 'tv' | 'movie',
    status: 'ongoing' as 'ongoing' | 'completed' | 'hiatus' | 'cancelled',
    genreId: '' as number | '',
    language: '' as string | '',
    year: '' as number | '',
    sortBy: 'popularity' as 'title' | 'rating' | 'popularity' | 'year' | 'episodes',
    sortOrder: 'desc' as 'asc' | 'desc'
  })

  // Use different search hooks based on type
  const { data: searchResults, isLoading: searchLoading } = useTMDBSearch(activeSearchQuery, 1)
  const { data: movieSearchResults, isLoading: movieSearchLoading } = useTMDBSearchMovies(activeSearchQuery, 1)
  const { data: tvSearchResults, isLoading: tvSearchLoading } = useTMDBSearchTVShows(activeSearchQuery, 1)

  const { data: popularMovies, isLoading: popularMoviesLoading } = useTMDBPopularMovies(1)
  const { data: popularTVShows, isLoading: popularTVLoading } = useTMDBPopularTVShows(1)
  const { data: trendingShows, isLoading: trendingLoading } = useTMDBTrending('day', 1)
  const { data: aiRecs, isLoading: aiRecsLoading, error: aiRecsError, refetch: refetchAI } = useAIRecommendations({ limit: 12, enabled: isAuthenticated })

  // Genre data
  const { data: movieGenres } = useTMDBMovieGenres()
  const { data: tvGenres } = useTMDBTVShowGenres()
  const combinedGenres = [
    ...(movieGenres?.genres || []),
    ...(tvGenres?.genres || [])
  ].reduce((acc: TMDBGenre[], g: TMDBGenre) => acc.find(x => x.id === g.id) ? acc : [...acc, g], [] as TMDBGenre[])
  const availableGenres = searchParams.type === 'movie'
    ? (movieGenres?.genres || [])
    : searchParams.type === 'tv'
      ? (tvGenres?.genres || [])
      : combinedGenres

  // Language options (common codes)
  const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' }
  ]

  // Years from current back to 1950
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: currentYear - 1950 + 1 }, (_, i) => currentYear - i)

  // Get the appropriate search results based on type
  const currentSearchResults = searchParams.type === 'movie' ? movieSearchResults :
                               searchParams.type === 'tv' ? tvSearchResults :
                               searchResults
  const currentSearchLoading = searchParams.type === 'movie' ? movieSearchLoading :
                               searchParams.type === 'tv' ? tvSearchLoading :
                               searchLoading

  const rawResults = currentSearchResults?.results || []
  const filteredResults = rawResults
    .filter((s: any) => {
      // Genre filter
      if (searchParams.genreId) {
        if (!Array.isArray(s.genre_ids) || !s.genre_ids.includes(searchParams.genreId as number)) {
          return false
        }
      }
      // Language filter
      if (searchParams.language) {
        const lang = (s as any).original_language
        if (lang !== searchParams.language) return false
      }
      // Year filter
      if (searchParams.year) {
        const dateStr = s.release_date || s.first_air_date
        if (!dateStr) return false
        const y = new Date(dateStr).getFullYear().toString()
        if (y !== String(searchParams.year)) return false
      }
      return true
    })
    .sort((a: any, b: any) => {
      const order = searchParams.sortOrder === 'asc' ? 1 : -1
      switch (searchParams.sortBy) {
        case 'title': {
          const ta = (a.title || a.name || '').toLowerCase()
          const tb = (b.title || b.name || '').toLowerCase()
          return ta < tb ? -1 * order : ta > tb ? 1 * order : 0
        }
        case 'rating':
          return ((a.vote_average || 0) - (b.vote_average || 0)) * order
        case 'year': {
          const ya = new Date((a.release_date || a.first_air_date || '1970-01-01')).getFullYear()
          const yb = new Date((b.release_date || b.first_air_date || '1970-01-01')).getFullYear()
          return (ya - yb) * order
        }
        case 'episodes':
          // Not available from search results; fallback to popularity
          return ((a.popularity || 0) - (b.popularity || 0)) * order
        case 'popularity':
        default:
          return ((a.popularity || 0) - (b.popularity || 0)) * order
      }
    })

  const addToWatchlist = useAddToWatchlist()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setActiveSearchQuery(searchQuery.trim())
      setSearchParams(prev => ({ ...prev, query: searchQuery.trim() }))
    }
  }

  const handleAddToWatchlist = async (showId: number, mediaType: 'movie' | 'tv') => {
    try {
      // Find the show data from the current results
      let showData = null;

      // Search in search results
      if (activeSearchQuery) {
        const currentSearchResults = searchParams.type === 'movie' ? movieSearchResults :
                                    searchParams.type === 'tv' ? tvSearchResults : searchResults;
        showData = currentSearchResults?.results?.find((s: any) => s.id === showId);
      }

      // If not found in search, check popular movies
      if (!showData && !activeSearchQuery) {
        showData = popularMovies?.results?.find((s: any) => s.id === showId);
      }

      // If not found in popular movies, check popular TV
      if (!showData && !activeSearchQuery) {
        showData = popularTVShows?.results?.find((s: any) => s.id === showId);
      }

      // If not found in popular, check trending
      if (!showData && !activeSearchQuery) {
        showData = trendingShows?.results?.find((s: any) => s.id === showId);
      }

      // If not found in trending, check AI recommendations
      if (!showData && !activeSearchQuery && aiRecs?.results) {
        showData = aiRecs.results.find((s: any) => s.id === showId);
      }

      if (!showData) {
        console.error('Show data not found for ID:', showId);
        alert('Show data not found. Please try again.');
        return;
      }

      // Prepare showData for backend
      const title = showData.title || showData.name || 'Unknown Title';
      const backendShowData = {
        title,
        mediaType,
        tmdbId: showId,
        imageUrl: showData.poster_path ? `https://image.tmdb.org/t/p/w500${showData.poster_path}` : undefined,
        totalEpisodes: mediaType === 'tv' && 'number_of_episodes' in showData ? (showData as any).number_of_episodes : undefined,
        duration: mediaType === 'movie' && 'runtime' in showData ? (showData as any).runtime :
                 (mediaType === 'tv' && 'episode_run_time' in showData && (showData as any).episode_run_time && (showData as any).episode_run_time.length > 0) ? (showData as any).episode_run_time[0] : undefined,
        showStatus: 'status' in showData ? (showData as any).status : undefined
      };

      await addToWatchlist.mutateAsync({
        showId: `tmdb-${mediaType}-${showId}`,
        status: 'plan-to-watch',
        showData: backendShowData
      });

      // Show success message
      alert('Show added to watchlist successfully!');
      // Navigate to watchlist page
      window.location.href = '/watchlist';
    } catch (error) {
      console.error('Failed to add to watchlist:', error);
      // Show error message
      alert('Failed to add show to watchlist. Please try again.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Discover Shows</h1>
          <p className="card-description">
            Search and explore anime and TV series
          </p>
        </div>
        <div className="card-content">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search for anime, TV shows, or movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!searchQuery.trim()}
              >
                Search
              </button>
            </div>
            
            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              {/* Type */}
              <select
                value={searchParams.type}
                onChange={(e) => setSearchParams(prev => ({ ...prev, type: e.target.value as any, genreId: '', language: '', year: '' }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="multi">All Content</option>
                <option value="tv">TV Series</option>
                <option value="movie">Movies</option>
              </select>

              {/* Genre */}
              <select
                value={String(searchParams.genreId || '')}
                onChange={(e) => setSearchParams(prev => ({ ...prev, genreId: e.target.value ? Number(e.target.value) : '' }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="">All Genres</option>
                {availableGenres?.map((g: any) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>

              {/* Language */}
              <select
                value={searchParams.language}
                onChange={(e) => setSearchParams(prev => ({ ...prev, language: e.target.value }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="">All Languages</option>
                {languageOptions.map(l => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>

              {/* Year */}
              <select
                value={String(searchParams.year || '')}
                onChange={(e) => setSearchParams(prev => ({ ...prev, year: e.target.value ? Number(e.target.value) : '' }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="">All Years</option>
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              {/* Sort By */}
              <select
                value={searchParams.sortBy}
                onChange={(e) => setSearchParams(prev => ({ ...prev, sortBy: e.target.value as any }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="popularity">Popularity</option>
                <option value="rating">Rating</option>
                <option value="title">Title</option>
                <option value="year">Year</option>
                <option value="episodes">Episodes</option>
              </select>

              {/* Sort Order */}
              <select
                value={searchParams.sortOrder}
                onChange={(e) => setSearchParams(prev => ({ ...prev, sortOrder: e.target.value as any }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
          </form>
        </div>
      </div>

      {/* Search Results */}
      {activeSearchQuery && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Search Results</h2>
            <p className="card-description">
              {currentSearchLoading ? 'Searching...' : `Found ${filteredResults.length} results for "${activeSearchQuery}"`}
            </p>
          </div>
          <div className="card-content">
            {currentSearchLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="space-y-3">
                    <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResults.map((show: TMDBShow) => (
                  <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-2xl">🔍</span>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No shows found
                </h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or filters
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Popular Movies */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Popular Movies</h2>
          <p className="card-description">
            Trending movies this week
          </p>
        </div>
        <div className="card-content">
          {popularMoviesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : popularMovies?.results ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularMovies.results.slice(0, 6).map((show: TMDBShow) => (
                <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Failed to load popular movies
            </div>
          )}
        </div>
      </div>

      {/* Popular TV Shows */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Popular TV Shows</h2>
          <p className="card-description">
            Trending TV series this week
          </p>
        </div>
        <div className="card-content">
          {popularTVLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : popularTVShows?.results ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularTVShows.results.slice(0, 6).map((show: TMDBShow) => (
                <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Failed to load popular TV shows
            </div>
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recommended For You</h2>
          <p className="card-description">Personalized picks based on your preferences</p>
        </div>
        <div className="card-content">
          {!isAuthenticated ? (
            <div className="text-center py-8 text-muted-foreground">
              Login to see personalized recommendations
            </div>
          ) : aiRecsError ? (
            <div className="text-center py-8">
              <div className="text-red-600 mb-3">Failed to load recommendations</div>
              {trendingShows?.results && trendingShows.results.length ? (
                <div>
                  <div className="text-sm text-muted-foreground mb-4">Showing popular picks instead</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trendingShows.results.slice(0, 6).map((show: TMDBShow) => (
                      <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
                    ))}
                  </div>
                </div>
              ) : (
                <button onClick={() => refetchAI()} className="px-4 py-2 bg-primary text-primary-foreground rounded">
                  Retry
                </button>
              )}
            </div>
          ) : aiRecsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : aiRecs?.results && aiRecs.results.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiRecs.results.slice(0, 12).map((show: TMDBShow) => (
                <TMDBShowCard key={`${show.media_type}-${show.id}`} show={show} onAddToWatchlist={handleAddToWatchlist} />
              ))}
            </div>
              ) : trendingShows?.results && trendingShows.results.length ? (
                <div>
                  <div className="text-sm text-muted-foreground mb-4">Showing popular picks</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trendingShows.results.slice(0, 6).map((show: TMDBShow) => (
                      <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
                    ))}
                  </div>
                </div>
              ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recommendations available yet
            </div>
          )}
        </div>
      </div>

      {/* Trending Today */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Trending Today</h2>
          <p className="card-description">
            What's hot right now
          </p>
        </div>
        <div className="card-content">
          {trendingLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : trendingShows?.results ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingShows.results.slice(0, 6).map((show: TMDBShow) => (
                <TMDBShowCard key={show.id} show={show} onAddToWatchlist={handleAddToWatchlist} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Failed to load trending shows
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
