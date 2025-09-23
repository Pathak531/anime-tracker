import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Link } from 'react-router-dom'
import { useWatchlist, useWatchlistStats, useRemoveFromWatchlist, useUpdateWatchlistItem } from '../hooks/useWatchlist'
import watchlistApi, { WatchlistItem } from '../utils/watchlistApi'
import ShareModal from '../components/Sharing/ShareModal'
import { toast } from 'react-hot-toast'
import {
  CheckCircle,
  Play,
  Pause,
  Square,
  Trash2,
  Star,
  Calendar,
  Share2,
  Globe, EyeOff, Copy, X } from 'lucide-react'

type WatchlistStatus = 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch'

const statusConfig = {
  'watching': {
    label: 'Watching',
    icon: Play,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100 dark:bg-blue-900/20'
  },
  'completed': {
    label: 'Completed',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100 dark:bg-green-900/20'
  },
  'on-hold': {
    label: 'On Hold',
    icon: Pause,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/20'
  },
  'dropped': {
    label: 'Dropped',
    icon: Square,
    color: 'text-red-600',
    bgColor: 'bg-red-100 dark:bg-red-900/20'
  },
  'plan-to-watch': {
    label: 'Plan to Watch',
    icon: Calendar,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100 dark:bg-purple-900/20'
  }
}

export default function Watchlist() {
  const { user, isAuthenticated } = useAuth()
  const [selectedStatus, setSelectedStatus] = useState<WatchlistStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'title' | 'updated' | 'rating' | 'releaseYear' | 'progress'>('updated')
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [shareItemId, setShareItemId] = useState<string | null>(null)
  const [shareItemSharedWith, setShareItemSharedWith] = useState<string[]>([])
  const [editingNotes, setEditingNotes] = useState<string | null>(null)
  const [notesValue, setNotesValue] = useState('')
  const [showListShareModal, setShowListShareModal] = useState(false)
  const [isPublic, setIsPublic] = useState(user?.isWatchlistPublic || false)

  const page = 1;
  const limit = 50;
  const { data: watchlistData, isLoading, error, refetch } = useWatchlist(
    selectedStatus === 'all' ? undefined : selectedStatus,
    page,
    limit
  )
  const removeItemMutation = useRemoveFromWatchlist()
  const updateItemMutation = useUpdateWatchlistItem()
  const { data: statsData } = useWatchlistStats()

  useEffect(() => {
    if (user) {
      setIsPublic(user?.isWatchlistPublic || false)
    }
  }, [user])

  // Helper function to safely get show title
  const getShowTitle = (item: WatchlistItem): string => {
    return item?.tmdbDetails?.title ||
           (item?.showId as any)?.title ||
           'Unknown Show'
  }

  // Helper function to safely get show cover image
  const getShowCoverImage = (item: WatchlistItem): string => {
    return item?.tmdbDetails?.coverImage ||
           (item?.showId as any)?.coverImage ||
           '/placeholder-poster.jpg'
  }

  // Helper function to safely get episode count
  const getEpisodeCount = (item: WatchlistItem): number => {
    return item?.tmdbDetails?.number_of_episodes ||
           (item?.showId as any)?.episodes ||
           0
  }

  // Helper function to safely get show status
  const getShowStatus = (item: WatchlistItem): string => {
    return item?.tmdbDetails?.status ||
           (item?.showId as any)?.status ||
           'Unknown'
  }

  const filteredItems = watchlistData?.data?.data?.filter((item: WatchlistItem) => {
    const title = getShowTitle(item)
    return title.toLowerCase().includes(searchQuery.toLowerCase())
  }) || []

  // Map watchlist items to include TMDB details similar to ShowDetail page
  const mappedItems = filteredItems.map((item: WatchlistItem) => {
    const tmdbDetails = item.tmdbDetails || (item.showId ? {
      title: (item.showId as any).title || 'Unknown Show',
      coverImage: (item.showId as any).coverImage || null,
      number_of_episodes: (item.showId as any).episodes || 0,
      status: (item.showId as any).status || 'Unknown',
      overview: (item.showId as any).description || '',
      mediaType: (item.showId as any).mediaType || 'movie'
    } : undefined)

    return { ...item, tmdbDetails };
  });

  const sortedItems = [...mappedItems].sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return (a.tmdbDetails?.title || '').localeCompare(b.tmdbDetails?.title || '')
      case 'updated':
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      case 'rating':
        return (b.rating || 0) - (a.rating || 0)
      case 'progress': {
        const aProgress = a.tmdbDetails?.number_of_episodes ? (a.progress.episodesWatched / a.tmdbDetails.number_of_episodes) : 0
        const bProgress = b.tmdbDetails?.number_of_episodes ? (b.progress.episodesWatched / b.tmdbDetails.number_of_episodes) : 0
        return bProgress - aProgress
      }
      default:
        return 0
    }
  })

  const openShareModal = (itemId: string, sharedWith: string[]) => {
    setShareItemId(itemId)
    setShareItemSharedWith(sharedWith)
    setShareModalOpen(true)
  }

  const handleShareUpdate = (userIds: string[]) => {
    setShareItemSharedWith(userIds)
    refetch()
  }

  const handleEditNotes = (itemId: string, currentNotes: string) => {
    setEditingNotes(itemId)
    setNotesValue(currentNotes)
  }

  const handleSaveNotes = async (itemId: string) => {
    try {
      await updateItemMutation.mutateAsync({ itemId, data: { notes: notesValue } })
      toast.success('Notes updated successfully.')
      refetch()
      setEditingNotes(null)
    } catch (error) {
      toast.error('Failed to update notes')
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItemMutation.mutateAsync(itemId)
      toast.success('Show removed from watchlist.')
    } catch (e) {
      console.error('Failed to remove item', e)
      alert('Failed to remove item from watchlist')
    }
  }

  const handleEpisodeIncrement = async (itemId: string, currentEpisodes: number) => {
    try {
      const newEpisodes = currentEpisodes + 1
      await updateItemMutation.mutateAsync({ itemId, data: { progress: { episodesWatched: newEpisodes } } })
      // refetch is handled by the mutation's onSuccess
    } catch (e) {
      console.error('Failed to increment episode', e)
      alert('Failed to update episode progress')
    }
  }

  const handleRatingUpdate = async (itemId: string, rating: number) => {
    try {
      await updateItemMutation.mutateAsync({ itemId, data: { rating } })
      // refetch is handled by the mutation's onSuccess
    } catch (e) {
      console.error('Failed to update rating', e)
      alert('Failed to update rating')
    }
  }

  const handleTogglePublic = async () => {
    try {
      const newPublicStatus = !isPublic;
      await watchlistApi.togglePublicWatchlist(newPublicStatus);
      setIsPublic(newPublicStatus);
      toast.success(`Your watchlist is now ${newPublicStatus ? 'public' : 'private'}.`);
    } catch (error) {
      toast.error('Failed to update privacy settings.');
    }
  };

  const handleToggleItemPublic = async (itemId: string, currentIsPublic: boolean) => {
    try {
      await watchlistApi.shareWatchlistItem(itemId, undefined, !currentIsPublic);
      toast.success(`Show is now ${!currentIsPublic ? 'public' : 'private'}.`);
      refetch();
    } catch (error) {
      toast.error('Failed to update item privacy.');
    }
  };

  const handleCopyPublicLink = () => {
    const link = `${window.location.origin}/watchlist/${user?.username}`;
    navigator.clipboard.writeText(link);
    toast.success('Public link copied to clipboard!');
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p>Please log in to view your watchlist.</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="card">
        <div className="card-header">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div>
              <h1 className="card-title text-2xl sm:text-3xl">My Watchlist</h1>
              <p className="card-description text-sm sm:text-base">
                Track your anime and TV series progress • {statsData?.data?.totalShows || 0} shows total
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowListShareModal(true)}
                className="btn-outline text-sm flex items-center gap-2 px-4 py-2"
              >
                <Share2 className="w-4 h-4" />
                Share Watchlist
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              placeholder="Search your watchlist..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as WatchlistStatus | 'all')}
              className="input min-w-[160px]"
            >
              <option value="all">All Status</option>
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'title' | 'updated' | 'rating' | 'releaseYear' | 'progress')}
              className="input min-w-[160px]"
            >
              <option value="updated">Recently Updated</option>
              <option value="title">Title A-Z</option>
              <option value="rating">Highest Rated</option>
              <option value="progress">Most Progress</option>
            </select>
          </div>
        </div>
      </div>

      {/* Continue Watching Section */}
      {sortedItems.filter(item => item.status === 'watching').length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title flex items-center gap-2">
              <Play className="w-5 h-5 text-primary" />
              Continue Watching
            </h2>
            <p className="card-description">Pick up where you left off</p>
          </div>
          <div className="p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedItems
                .filter(item => item.status === 'watching')
                .slice(0, 8)
                .map((item) => {
                  const tmdbDetails = item.tmdbDetails
                  const progressPercentage = tmdbDetails?.number_of_episodes
                    ? Math.round((item.progress.episodesWatched / tmdbDetails.number_of_episodes) * 100)
                    : 0

                  return (
                    <div key={item._id} className="flex gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer group">
                      <img
                        src={getShowCoverImage(item)}
                        alt={getShowTitle(item)}
                        className="w-16 h-24 object-cover rounded flex-shrink-0"
                        onError={(e) => { e.currentTarget.src = '/placeholder-poster.jpg' }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                          {getShowTitle(item)}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          {item.progress?.episodesWatched || 0}/{getEpisodeCount(item) || '?'} episodes
                        </p>
                        <div className="w-full bg-muted rounded-full h-1.5 mb-2">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleEpisodeIncrement(item._id, item.progress?.episodesWatched || 0)
                          }}
                          className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                        >
                          +1 Episode
                        </button>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      )}

      {/* Watchlist Items */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="card p-6 animate-pulse">
              <div className="aspect-[2/3] bg-muted rounded-lg" />
              <div className="h-4 bg-muted rounded w-3/4 mt-4" />
              <div className="h-3 bg-muted rounded w-1/2 mt-2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card p-6 text-center text-red-600">
          <p className="text-lg font-medium mb-2">Failed to load watchlist</p>
          <p className="text-sm text-muted-foreground mb-4">Please check your connection and try again.</p>
          <button onClick={() => refetch()} className="btn-primary">
            Try Again
          </button>
        </div>
      ) : sortedItems.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
            <Calendar className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Your watchlist is empty</h3>
          <p className="text-muted-foreground mb-6">
            Start building your collection by adding shows from the browse page.
          </p>
          <Link to="/shows" className="btn-primary">
            Browse Shows
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Results Summary */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing {sortedItems.length} {sortedItems.length === 1 ? 'show' : 'shows'}
              {selectedStatus !== 'all' && ` in ${statusConfig[selectedStatus].label}`}
            </span>
            <span>Sorted by {sortBy === 'updated' ? 'Recently Updated' : sortBy === 'title' ? 'Title A-Z' : sortBy === 'rating' ? 'Highest Rated' : 'Most Progress'}</span>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedItems.map((item) => {
            const tmdbDetails = item.tmdbDetails
            const statusInfo = statusConfig[item.status]
            const StatusIcon = statusInfo.icon
            const progressPercentage = tmdbDetails?.number_of_episodes
              ? Math.round(((item.progress?.episodesWatched || 0) / tmdbDetails.number_of_episodes) * 100)
              : 0

            return (
              <div key={item._id} className="card group hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={getShowCoverImage(item)}
                    alt={getShowTitle(item)}
                    className="w-full aspect-[2/3] object-cover rounded-t-lg"
                    onError={(e) => { e.currentTarget.src = '/placeholder-poster.jpg' }}
                  />
                  <div className="absolute top-2 right-2">
                    <div className={`inline-flex p-1.5 rounded-full ${statusInfo.bgColor}`}>
                      <StatusIcon className={`w-4 h-4 ${statusInfo.color}`} />
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="bg-black/70 text-white px-2 py-1 rounded text-xs">
                      {item.progress?.episodesWatched || 0}/{getEpisodeCount(item) || '?'} episodes
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {getShowTitle(item)}
                  </h3>

                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{getShowStatus(item)}</span>
                      {item.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current text-yellow-500" />
                          <span className="text-xs">{item.rating}/10</span>
                        </div>
                      )}
                    </div>

                    {item.status === 'watching' && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>Progress</span>
                          <div className="flex items-center gap-2">
                            <span>{progressPercentage}%</span>
                            <button
                              onClick={() => handleEpisodeIncrement(item._id, item.progress?.episodesWatched || 0)}
                              className="px-2 py-1 bg-primary text-primary-foreground text-xs rounded hover:bg-primary/90 transition-colors"
                              title="Mark next episode as watched"
                            >
                              +1 Episode
                            </button>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <select
                        value={item.status}
                        onChange={async (e) => {
                          try {
                            await updateItemMutation.mutateAsync({ itemId: item._id, data: { status: e.target.value as WatchlistStatus } })
                            // refetch is handled by the mutation's onSuccess
                          } catch (err) {
                            alert('Failed to update status')
                          }
                        }}
                        className="text-xs input py-1 px-2 min-w-0 flex-1 mr-2"
                      >
                        {Object.entries(statusConfig).map(([key, config]) => (
                          <option key={key} value={key}>{config.label}</option>
                        ))}
                      </select>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openShareModal(item._id, item.sharedWith || [])}
                          className="p-1.5 rounded hover:bg-muted transition-colors"
                          title="Share with friends"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveItem(item._id)}
                          className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Remove from watchlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-muted-foreground">Rate:</label>
                        <select
                          value={item.rating || ''}
                          onChange={(e) => handleRatingUpdate(item._id, parseInt(e.target.value) || 0)}
                          className="text-xs input py-1 px-2"
                        >
                          <option value="">No rating</option>
                          {Array.from({ length: 10 }, (_, i) => i + 1).map(rating => (
                            <option key={rating} value={rating}>{rating}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handleToggleItemPublic(item._id, item.isPublic)}
                                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                                title={item.isPublic ? 'Make private' : 'Make public'}
                            >
                                {item.isPublic ? <Globe className="w-3 h-3 text-green-500" /> : <EyeOff className="w-3 h-3" />}
                                <span>{item.isPublic ? 'Public' : 'Private'}</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 flex-1">
                        <label className="text-xs text-muted-foreground">Notes:</label>
                        {editingNotes === item._id ? (
                          <div className="flex-1">
                            <textarea
                              value={notesValue}
                              onChange={(e) => setNotesValue(e.target.value)}
                              className="w-full text-xs input py-1 px-2"
                              rows={2}
                              placeholder="Add notes..."
                            />
                            <div className="flex gap-2 mt-1">
                              <button
                                onClick={() => handleSaveNotes(item._id)}
                                className="text-xs btn-primary px-2 py-1"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingNotes(null)}
                                className="text-xs btn-outline px-2 py-1"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">
                              {item.notes || 'No notes'}
                            </p>
                            <button
                              onClick={() => handleEditNotes(item._id, item.notes || '')}
                              className="text-xs text-primary hover:underline mt-1"
                            >
                              {item.notes ? 'Edit' : 'Add'} notes
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
          </div>
        </div>
      )}

      {shareItemId && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => {
            setShareModalOpen(false)
            setShareItemId(null)
            setShareItemSharedWith([])
          }}
          itemId={shareItemId}
          currentSharedWith={shareItemSharedWith}
          onShare={handleShareUpdate}
        />
      )}

      {/* Watchlist Share Modal */}
      {showListShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Share Your Watchlist
              </h2>
              <button
                onClick={() => setShowListShareModal(false)}
                className="p-1 rounded hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <h3 className="font-medium">Public Watchlist</h3>
                  <p className="text-sm text-muted-foreground">
                    Allow anyone to view your public items via a link.
                  </p>
                </div>
                <button
                  role="switch"
                  aria-checked={isPublic}
                  onClick={handleTogglePublic}
                  className={`${isPublic ? 'bg-primary' : 'bg-muted'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
                >
                  <span className={`${isPublic ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                </button>
              </div>
              {isPublic && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                  <p className="text-sm text-blue-800 dark:text-blue-300 truncate">
                    <Link to={`/watchlist/${user?.username}`} className="font-semibold underline hover:text-blue-600">/watchlist/{user?.username}</Link>
                  </p>
                  <button onClick={handleCopyPublicLink} className="btn-outline text-sm flex items-center gap-2 flex-shrink-0">
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
