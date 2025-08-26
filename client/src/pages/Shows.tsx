import { useState } from 'react'
import { Search, Star, Play, Plus, Filter, TrendingUp, Calendar, Clock } from 'lucide-react'
import { useAddToWatchlist } from '../hooks'
import { 
  useTMDBSearch, 
  useTMDBPopularMovies, 
  useTMDBPopularTVShows, 
  useTMDBTrending,
  useTMDBUpcomingMovies,
  useTMDBTVAiringToday
} from '../hooks/useTMDB'
import { TMDBShow } from '../utils/tmdbApi'

// TMDB Show Card Component
function TMDBShowCard({ show, onAddToWatchlist }: { show: TMDBShow; onAddToWatchlist: (showId: number, mediaType: 'movie' | 'tv') => void }) {
  const title = show.title || show.name || 'Unknown Title'
  const releaseDate = show.release_date || show.first_air_date
  const year = releaseDate ? new Date(releaseDate).getFullYear() : 'Unknown'
  const mediaType = show.media_type || (show.title ? 'movie' : 'tv')
  
  return (
    <div className="group space-y-3">
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
        <img
          src={show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : '/placeholder-poster.jpg'}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = '/placeholder-poster.jpg'
          }}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/70 text-white px-2 py-1 rounded text-sm">
          <Star className="w-4 h-4 fill-current" />
          <span>{show.vote_average.toFixed(1)}</span>
        </div>
        <div className="absolute bottom-2 left-2 right-2 flex gap-2">
          <button className="flex-1 bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-medium hover:bg-primary/90 transition-colors">
            <Play className="w-4 h-4 inline mr-1" />
            Watch
          </button>
          <button
            onClick={() => onAddToWatchlist(show.id, mediaType)}
            className="bg-secondary text-secondary-foreground px-3 py-1 rounded text-sm font-medium hover:bg-secondary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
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
            {show.popularity.toFixed(0)}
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
  const [searchQuery, setSearchQuery] = useState('')
  const [searchParams, setSearchParams] = useState({
    query: '',
    type: 'anime' as 'anime' | 'tv' | 'movie',
    status: 'ongoing' as 'ongoing' | 'completed' | 'hiatus' | 'cancelled',
    sortBy: 'popularity' as 'title' | 'rating' | 'popularity' | 'year' | 'episodes',
    sortOrder: 'desc' as 'asc' | 'desc'
  })

  const { data: searchResults, isLoading: searchLoading } = useTMDBSearch(searchQuery, 1)
  const { data: popularMovies, isLoading: popularMoviesLoading } = useTMDBPopularMovies(1)
  const { data: popularTVShows, isLoading: popularTVLoading } = useTMDBPopularTVShows(1)
  const { data: trendingShows, isLoading: trendingLoading } = useTMDBTrending('day', 1)
  const { data: upcomingMovies, isLoading: upcomingLoading } = useTMDBUpcomingMovies(1)
  const { data: airingToday, isLoading: airingLoading } = useTMDBTVAiringToday(1)
  const addToWatchlist = useAddToWatchlist()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setSearchParams(prev => ({ ...prev, query: searchQuery.trim() }))
    }
  }

  const handleAddToWatchlist = async (showId: number, mediaType: 'movie' | 'tv') => {
    try {
      // For now, we'll use a placeholder showId since we need to integrate with our backend
      // In a real app, you'd want to create a mapping between TMDB IDs and your internal show IDs
      await addToWatchlist.mutateAsync({
        showId: `tmdb-${mediaType}-${showId}`, // Placeholder ID
        status: 'plan-to-watch'
      })
      // Show success message (you can add toast notification here)
    } catch (error) {
      console.error('Failed to add to watchlist:', error)
      // Show error message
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
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Search
              </button>
            </div>
            
            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <select
                value={searchParams.type}
                onChange={(e) => setSearchParams(prev => ({ ...prev, type: e.target.value as any }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="anime">Anime</option>
                <option value="tv">TV Series</option>
                <option value="movie">Movies</option>
              </select>
              
              <select
                value={searchParams.status}
                onChange={(e) => setSearchParams(prev => ({ ...prev, status: e.target.value as any }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="hiatus">Hiatus</option>
                <option value="cancelled">Cancelled</option>
              </select>
              
              <select
                value={searchParams.sortBy}
                onChange={(e) => setSearchParams(prev => ({ ...prev, sortBy: e.target.value as any }))}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="popularity">Popularity</option>
                <option value="rating">Rating</option>
                <option value="title">Title</option>
                <option value="year">Year</option>
                <option value="episodes">Episodes</option>
              </select>
            </div>
          </form>
        </div>
      </div>

      {/* Search Results */}
      {searchQuery && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Search Results</h2>
            <p className="card-description">
              {searchLoading ? 'Searching...' : `Found ${searchResults?.total_results || 0} results`}
            </p>
          </div>
          <div className="card-content">
            {searchLoading ? (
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
            ) : searchResults?.results && searchResults.results.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.results.map((show) => (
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
              {popularMovies.results.slice(0, 6).map((show) => (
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
              {popularTVShows.results.slice(0, 6).map((show) => (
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
              {trendingShows.results.slice(0, 6).map((show) => (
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
