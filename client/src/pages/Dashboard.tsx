import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useWatchlistStats } from '../hooks/useWatchlist'
import { useTMDBTrending } from '../hooks/useTMDB'
import { useAIRecommendations } from '../hooks/useRecommendations'

import api from '../utils/api';
import {
  BookOpen,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
  TrendingUp,
  Users,
  Star,
  Share2,
} from 'lucide-react';

interface SharedItem {
  _id: string;
  showId: {
    _id: string;
    title: string;
    coverImage: string
  };
  userId: { username: string };
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: watchlistStats, isLoading: statsLoading } = useWatchlistStats()
  const { data: trendingShows, isLoading: trendingLoading } = useTMDBTrending('day', 1)
  const { data: aiRecommendations, isLoading: recommendationsLoading } = useAIRecommendations()

  const [sharedItems, setSharedItems] = useState<SharedItem[]>([]);
  const [sharedLoading, setSharedLoading] = useState(false);

  const fetchSharedItems = useCallback(async () => {
    setSharedLoading(true);
    try {
      const response = await api.get('/watchlist/shared');
      const items = (response.data as any)?.items || [];
      setSharedItems(items);
    } catch (error) {
      console.error('Failed to fetch shared items:', error);
      setSharedItems([]); // Ensure empty array on error
    } finally {
      setSharedLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchSharedItems();
    }
  }, [user, fetchSharedItems]);

  const stats = [
    {
      label: 'Watching',
      value: watchlistStats?.data?.watching || 0,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20'
    },
    {
      label: 'Completed',
      value: watchlistStats?.data?.completed || 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20'
    },
    {
      label: 'On Hold',
      value: watchlistStats?.data?.onHold || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20'
    },
    {
      label: 'Dropped',
      value: watchlistStats?.data?.dropped || 0,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/20'
    }
  ]

  const quickActions = [
    {
      title: 'Add New Show',
      description: 'Search and add a new anime or TV series to your watchlist',
      icon: Plus,
      href: '/shows',
      color: 'text-primary'
    },
    {
      title: 'Update Progress',
      description: 'Mark episodes as watched and update your progress',
      href: '/watchlist',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Join Club',
      description: 'Find and join community clubs to discuss your favorite shows',
      href: '/clubs',
      icon: Users,
      color: 'text-purple-600'
    },
    {
      title: 'Write Review',
      description: 'Share your thoughts on shows you\'ve watched',
      href: '/shows',
      icon: Star,
      color: 'text-yellow-600'
    }
  ]

  const recentActivity = [
    {
      type: 'episode',
      message: 'Marked Episode 12 of "Attack on Titan" as watched',
      time: '2 hours ago',
      show: 'Attack on Titan'
    },
    {
      type: 'show',
      message: 'Added "Demon Slayer" to your watchlist',
      time: '1 day ago',
      show: 'Demon Slayer'
    },
    {
      type: 'review',
      message: 'Wrote a review for "One Piece"',
      time: '3 days ago',
      show: 'One Piece'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.username || 'Anime Fan'}! 🎉
        </h1>
        <p className="text-primary-foreground/90">
          Ready to continue your anime journey? Here's what's happening with your watchlist.
        </p>
      </div>



      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsLoading ? (
          // Loading skeleton
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-20 animate-pulse" />
                  <div className="h-8 bg-muted rounded w-16 animate-pulse" />
                </div>
                <div className="w-12 h-12 bg-muted rounded-full animate-pulse" />
              </div>
            </div>
          ))
        ) : (
          stats.map((stat) => (
            <div key={stat.label} className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
            <p className="card-description">
              Common tasks to help you manage your watchlist
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.href}
                  className="group p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors`}>
                      <action.icon className={`w-5 h-5 ${action.color}`} />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
            <p className="card-description">
              Your latest watchlist updates and activities
            </p>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      {activity.message}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                      <span className="text-xs text-primary font-medium">{activity.show}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Shared With Me */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-500" />
            Shared With Me
          </h2>
          <p className="card-description">
            Shows your friends have shared with you
          </p>
        </div>
        <div className="card-content">
          {sharedLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg animate-pulse">
                  <div className="w-12 h-16 bg-muted rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : sharedItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sharedItems.map((item) => (
                item.showId ? (
                  <div key={item._id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                      <img
                        src={item.showId.coverImage || '/placeholder-poster.jpg'}
                        alt={item.showId.title}
                        className="w-12 h-16 object-cover rounded"
                      />
                    <div className="flex-1">
                      <h3 className="font-medium text-sm line-clamp-2">{item.showId.title || 'Unlisted Title'}</h3>
                      <p className="text-xs text-muted-foreground">Shared by {item.userId?.username || 'Anonymous'}</p>
                    </div>
                  </div>
                ) : null
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No shows have been shared with you yet.</p>
          )}
        </div>
      </div>

      {/* Progress Summary */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Progress Summary</h2>
          <p className="card-description">
            Overview of your watching progress and achievements
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
              {watchlistStats?.data?.totalEpisodesWatched || 0}
              </div>
              <p className="text-sm text-muted-foreground">Episodes Watched</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
              {Math.floor((watchlistStats?.data?.totalTimeWatched || 0) / 60)}h
              </div>
              <p className="text-sm text-muted-foreground">Total Watch Time</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
              {watchlistStats?.data?.totalShows || 0}
              </div>
              <p className="text-sm text-muted-foreground">Total Shows</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended for You */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recommended for You</h2>
          <p className="card-description">
            Personalized recommendations based on your preferences and watchlist
          </p>
        </div>
        <div className="card-content">
          {recommendationsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : aiRecommendations?.results && aiRecommendations.results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiRecommendations.results.slice(0, 3).map((show) => (
                <div
                  key={show.id}
                  className="group space-y-3 cursor-pointer"
                  onClick={() => navigate(`/shows/${show.media_type || (show.title ? 'movie' : 'tv')}/${show.id}`)}
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-lg" >
                    <img
                      src={show.poster_path ? `https://image.tmdb.org/t/p/w300${show.poster_path}` : '/placeholder-poster.jpg'}
                      alt={show.title || show.name || 'Unknown Title'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder-poster.jpg'
                      }}
                    />
                    <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/70 text-white px-2 py-1 rounded text-sm">
                      <Star className="w-4 h-4 fill-current" />
                      <span>{show.vote_average.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {show.title || show.name || 'Unknown Title'}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span className="capitalize">{show.media_type || (show.title ? 'movie' : 'tv')}</span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {show.popularity.toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recommendations available. Try adding more shows to your watchlist or updating your preferences.
            </div>
          )}
        </div>
      </div>

      {/* Trending Today */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Trending Today</h2>
          <p className="card-description">
            What's hot right now on TMDB
          </p>
        </div>
        <div className="card-content">
          {trendingLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : trendingShows?.results && trendingShows.results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trendingShows.results.slice(0, 3).map((show) => (
                <div
                  key={show.id}
                  className="group space-y-3 cursor-pointer"
                  onClick={() => navigate(`/shows/${show.media_type || (show.title ? 'movie' : 'tv')}/${show.id}`)}
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-lg" >
                    <img
                      src={show.poster_path ? `https://image.tmdb.org/t/p/w300${show.poster_path}` : '/placeholder-poster.jpg'}
                      alt={show.title || show.name || 'Unknown Title'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder-poster.jpg'
                      }}
                    />
                    <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/70 text-white px-2 py-1 rounded text-sm">
                      <Star className="w-4 h-4 fill-current" />
                      <span>{show.vote_average.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {show.title || show.name || 'Unknown Title'}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span className="capitalize">{show.media_type || (show.title ? 'movie' : 'tv')}</span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {show.popularity.toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Failed to load trending content
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
