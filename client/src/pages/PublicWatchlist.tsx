import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, User, Calendar } from 'lucide-react'
import watchlistApi, { WatchlistItem } from '../utils/watchlistApi'
import FollowButton from '../components/Sharing/FollowButton'

export default function PublicWatchlist() {
  const { username } = useParams<{ username: string }>()
  const navigate = useNavigate()
  const [items, setItems] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<{ id: string; username: string } | null>(null)

  useEffect(() => {
    if (username) {
      fetchPublicWatchlist()
    }
  }, [username])

  const fetchPublicWatchlist = async () => {
    try {
      setLoading(true)
      const response = await watchlistApi.getPublicWatchlist(username!)
      setItems(response.data?.items || [])
      setUser(response.data?.user || null)
    } catch (err: any) {
      setError(err.message || 'Failed to load public watchlist')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'watching': return 'bg-blue-500'
      case 'completed': return 'bg-green-500'
      case 'on-hold': return 'bg-yellow-500'
      case 'dropped': return 'bg-red-500'
      case 'plan-to-watch': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'watching': return 'Watching'
      case 'completed': return 'Completed'
      case 'on-hold': return 'On Hold'
      case 'dropped': return 'Dropped'
      case 'plan-to-watch': return 'Plan to Watch'
      default: return status
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-muted-foreground mb-4">{error || 'User not found'}</p>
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/shows')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Shows
          </button>
        </div>

        {/* User Info */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user.username}'s Watchlist</h1>
              <p className="text-muted-foreground flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Public watchlist • {items.length} items
              </p>
            </div>
          </div>
          <FollowButton userId={user.id} username={user.username} />
        </div>

        {/* Watchlist Items */}
        {items.length === 0 ? (
          <div className="text-center py-12">
            <Eye className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No public items</h2>
            <p className="text-muted-foreground">
              {user.username} hasn't made any watchlist items public yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-card rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="aspect-[2/3] relative">
                  <img
                    src={item.showId.coverImage || '/placeholder-poster.jpg'}
                    alt={item.showId.title}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium text-white ${getStatusColor(item.status)}`}>
                    {getStatusText(item.status)}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {item.showId.title}
                  </h3>

                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{item.showId.episodes} episodes</span>
                    </div>

                    {item.rating && (
                      <div className="flex items-center gap-2">
                        <span>⭐ {item.rating}/10</span>
                      </div>
                    )}

                    {item.progress.episodesWatched > 0 && (
                      <div className="flex items-center gap-2">
                        <span>Progress: {item.progress.episodesWatched}/{item.showId.episodes}</span>
                      </div>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
