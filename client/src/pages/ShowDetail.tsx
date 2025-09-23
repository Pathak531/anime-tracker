import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Star, Play, Plus, Calendar, Clock, ExternalLink, Sun, Moon, Monitor, Loader2, Check } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import ReviewList from '../components/Reviews/ReviewList'
import { useStreamingServices } from '../hooks/useStreaming'
import { toast } from 'react-hot-toast'
import { useAddToWatchlist } from '../hooks/useWatchlist'
import { TMDBShowDetails, TMDBShow } from '../utils/tmdbApi'
import { useAIRecommendations } from '../hooks/useRecommendations'

export default function ShowDetail() {
  const { mediaType, id } = useParams<{ mediaType: string; id: string }>()
  const navigate = useNavigate()
  const [show, setShow] = useState<TMDBShowDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [inWatchlist, setInWatchlist] = useState(false);

  const addToWatchlistMutation = useAddToWatchlist();
  // Remove unused addToWatchlist to fix TS warning
  const { data: streamingData } = useStreamingServices(Number(id), mediaType as 'movie' | 'tv')

  const { data: recommendations, isLoading: recommendationsLoading } = useAIRecommendations({
    enabled: !!show,
    showId: show ? `tmdb-${mediaType}-${show.id}` : undefined
  });
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const fetchShowDetails = async () => {
      if (!mediaType || !id) return

      try {
        setLoading(true)
        const tmdb = await import('../utils/tmdbApi')
        const showData = mediaType === 'movie'
          ? await tmdb.default.getMovieDetails(Number(id))
          : await tmdb.default.getTVShowDetails(Number(id))
        setShow(showData)
      } catch (err: any) {
        setError(err.message || 'Failed to load show details')
      } finally {
        setLoading(false)
      }
    }

    fetchShowDetails()
  }, [mediaType, id])

  useEffect(() => {
    const checkWatchlistStatus = async () => {
      if (!id || !mediaType) return;
      interface WatchlistCheckResponse {
        exists: boolean;
        // You can add other properties from the response if needed
      }
      try {
        const api = (await import('../utils/api')).default;
        const response = await api.post<WatchlistCheckResponse>('/watchlist/check', {
          tmdbId: Number(id),
          mediaType: mediaType,
        });
        if (response.data.exists) {
          setInWatchlist(true);
        }
      } catch (error) {
        console.error('Failed to check watchlist status:', error);
      }
    };

    checkWatchlistStatus();
  }, [mediaType, id])

  const handleAddToWatchlist = async () => {
    if (!show) return

    try {
      const showData = {
        title: show.title || show.name || 'Unknown Title',
        overview: show.overview,
        imageUrl: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : undefined,
        totalEpisodes: mediaType === 'tv' ? show.number_of_episodes : undefined,
        duration: show.runtime || (show.episode_run_time && show.episode_run_time[0]),
        showStatus: show.status,
        mediaType: mediaType as 'movie' | 'tv',
        tmdbId: show.id,
        release_date: show.release_date || show.first_air_date,
        genres: show.genres.map(g => g.name)
      };

      const payload = {
        showId: `tmdb-${mediaType}-${show.id}`,
        status: 'plan-to-watch' as const,
        showData,
      };

      // Validate payload before sending
      if (!payload.showData.title || !payload.showData.mediaType || !payload.showData.tmdbId) {
        console.error('Missing required showData fields:', payload.showData);
        toast.error('Missing required show data. Please try again.');
        return;
      }

      await addToWatchlistMutation.mutateAsync(payload);

      toast.success('Added to watchlist! Redirecting...');
      // Navigate to watchlist page after successful addition
      navigate('/watchlist')
    } catch (error: any) {
      console.error('Failed to add to watchlist:', error);
      const errorMessage = error.response?.data?.message || 'An unknown error occurred.';

      if (errorMessage.includes('already in your watchlist')) {
        toast.error(errorMessage);
        navigate('/watchlist'); // Redirect if it's already there
      } else {
        toast.error(`Failed to add: ${errorMessage}`);
      }
    }
  }

  const handleSetReminder = async () => {
    if (!show) return

    try {
      // Determine a schedule time: use release_date/first_air_date if in the future, else +24h
      const dateStr = show.release_date || show.first_air_date
      const now = new Date()
      let scheduledAt = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      if (dateStr) {
        const parsed = new Date(dateStr)
        if (!isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
          // Set to 09:00 local time on that date for better UX
          parsed.setHours(9, 0, 0, 0)
          scheduledAt = parsed
        }
      }

      // Lazy import to avoid circular deps and only when needed
      const { createReminder } = await import('../utils/remindersApi')
      await createReminder({
        scheduledAt: scheduledAt.toISOString(),
        channel: 'email',
        label: 'Episode/Season Reminder',
        tmdb: {
          id: show.id,
          mediaType: mediaType as 'movie' | 'tv',
          title: show.title || show.name || 'Unknown Title',
        },
      })

      alert('Reminder scheduled successfully. You will receive an email when it is due.')
    } catch (error) {
      console.error('Failed to set reminder', error)
      alert('Failed to set reminder. Please try again later.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error || !show) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-muted-foreground mb-4">{error || 'Show not found'}</p>
          <button
            onClick={() => navigate('/shows')}
            className="btn-primary"
          >
            Back to Shows
          </button>
        </div>
      </div>
    )
  }

  const title = show.title || show.name || 'Unknown Title'
  const releaseDate = show.release_date || show.first_air_date
  const year = releaseDate ? new Date(releaseDate).getFullYear() : 'Unknown'
  const runtime = show.runtime || (show.episode_run_time && show.episode_run_time[0])
  const streamingProviders = streamingData?.streamingServices || []

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-6">
        <button
          onClick={() => navigate('/shows')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Shows
        </button>
      </div>

      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />
        {show.backdrop_path && (
          <img
            src={`https://image.tmdb.org/t/p/w1280${show.backdrop_path}`}
            alt={title}
            className="w-full h-96 object-cover"
          />
        )}
        <div className="container mx-auto px-4 py-8 relative z-20">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0">
              <img
                src={show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : '/placeholder-poster.jpg'}
                alt={title}
                className="w-64 h-96 object-cover rounded-lg shadow-lg"
              />
            </div>

            {/* Details */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-4">{title}</h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{show.vote_average.toFixed(1)}</span>
                  <span className="text-muted-foreground">({show.vote_count} votes)</span>
                </div>
                <span className="text-muted-foreground">•</span>
                <span>{year}</span>
                <span className="text-muted-foreground">•</span>
                <span className="capitalize">{mediaType}</span>
                {runtime && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {runtime} min
                    </span>
                  </>
                )}
              </div>

              {/* Genres */}
              {show.genres && show.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {show.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Overview */}
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                {show.overview}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
{streamingProviders.length > 0 ? (
  <div className="flex gap-2">
    {streamingProviders.slice(0, 3).map((provider) => {
      // Use provider's link (direct streaming link if available, else TMDB watch page)
      const watchLink = provider.link || streamingData?.link || '#';
      return (
        <a
          key={provider.providerId}
          href={watchLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <img
            src={`https://image.tmdb.org/t/p/w45${provider.logoPath}`}
            alt={provider.provider}
            className="w-6 h-6 rounded"
          />
          <span>Watch on {provider.provider}</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      );
    })}
  </div>
) : (
  <button
    disabled
    className="flex items-center gap-2 bg-muted text-muted-foreground px-6 py-3 rounded-lg cursor-not-allowed"
  >
    <Play className="w-5 h-5" />
    Watch Now
  </button>
)}

                {inWatchlist ? (
                  <button
                    onClick={() => navigate('/watchlist')}
                    className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Check className="w-5 h-5" />
                    View in Watchlist
                  </button>
                ) : (
                  <button
                    onClick={handleAddToWatchlist}
                    className="flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg hover:bg-secondary/90 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Add to Watchlist
                  </button>
                )}

                <button
                  onClick={handleSetReminder}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Calendar className="w-5 h-5" />
                  Set Reminder
                </button>
              </div>

              {/* Theme Settings */}
              <div className="mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Theme Settings</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme('light')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'light'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-foreground border-border hover:bg-accent'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    Light
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-foreground border-border hover:bg-accent'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    Dark
                  </button>
                  <button
                    onClick={() => setTheme('system')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'system'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-foreground border-border hover:bg-accent'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                    System
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="container mx-auto px-4 py-12">
        <ReviewList showId={`tmdb-${mediaType}-${show.id}`} showData={show} />
      </div>

      {/* AI Recommendations Section */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-6">You Might Also Like</h2>
        {recommendationsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : recommendations?.results && recommendations.results.length > 0 ? (
          <div className="flex overflow-x-auto space-x-6 pb-4 -mb-4 scrollbar-hide">
            {recommendations.results.map((rec: TMDBShow) => (
              <div
                key={rec.id}
                className="group cursor-pointer flex-shrink-0 w-40 md:w-48"
              >
                <div 
                  className="relative aspect-[2/3] overflow-hidden rounded-lg"
                  onClick={() => navigate(`/shows/${rec.media_type || mediaType}/${rec.id}`)}
                >
                  <img
                    src={rec.poster_path ? `https://image.tmdb.org/t/p/w300${rec.poster_path}` : '/placeholder-poster.jpg'}
                    alt={rec.title || rec.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/70 text-white px-2 py-1 rounded text-xs">
                    <Star className="w-3 h-3 fill-current" />
                    <span>{rec.vote_average.toFixed(1)}</span>
                  </div>
                </div>
                <h3 
                  className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 mt-2 text-sm"
                  onClick={() => navigate(`/shows/${rec.media_type || mediaType}/${rec.id}`)}
                >
                  {rec.title || rec.name}
                </h3>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No recommendations available for this show at the moment.</p>
          </div>
        )}
      </div>
    </div>
  )
}
