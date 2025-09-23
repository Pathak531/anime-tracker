import { Clock, Target, Activity, Star, Eye, CheckCircle } from 'lucide-react'
import { useUserStats } from '../hooks/useAnalytics'
import { useAuth } from '../hooks/useAuth'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  LineChart,
  Line
} from 'recharts'

export default function Analytics() {
  const { user } = useAuth()
  const { data: stats, isLoading, error } = useUserStats(user?.id || '')

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Analytics</h1>
          <p className="text-muted-foreground">Unable to load analytics data</p>
        </div>
      </div>
    )
  }

  const formatWatchTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}h ${remainingMinutes}m`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  // Prepare data for charts
  const statusData = [
    { name: 'Watching', value: stats.statusDistribution.watching, color: '#3b82f6' },
    { name: 'Completed', value: stats.statusDistribution.completed, color: '#10b981' },
    { name: 'On Hold', value: stats.statusDistribution['on-hold'], color: '#f59e0b' },
    { name: 'Dropped', value: stats.statusDistribution.dropped, color: '#ef4444' },
    { name: 'Plan to Watch', value: stats.statusDistribution['plan-to-watch'], color: '#6b7280' },
  ].filter(item => item.value > 0)

  const genreData = stats.topGenres.slice(0, 8).map(([genre, count]) => ({
    genre,
    count
  }))

  const watchHistoryData = stats.watchHistory.map(item => ({
    month: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    shows: item.count
  }))

  const watchTimeData = stats.watchTimeHistory?.map(item => ({
    month: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    minutes: item.minutes
  })) || []



  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Your anime watching insights and statistics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-card rounded-lg p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-8 h-8 text-blue-500" />
              <h3 className="text-lg font-semibold">Total Watch Time</h3>
            </div>
            <p className="text-3xl font-bold">{formatWatchTime(stats.totalWatchTime)}</p>
            <p className="text-sm text-muted-foreground">Minutes spent watching</p>
          </div>

          <div className="bg-card rounded-lg p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <Target className="w-8 h-8 text-green-500" />
              <h3 className="text-lg font-semibold">Completion Rate</h3>
            </div>
            <p className="text-3xl font-bold">{stats.completionRate.toFixed(1)}%</p>
            <p className="text-sm text-muted-foreground">Shows completed</p>
          </div>

          <div className="bg-card rounded-lg p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <Eye className="w-8 h-8 text-purple-500" />
              <h3 className="text-lg font-semibold">Shows Tracked</h3>
            </div>
            <p className="text-3xl font-bold">{stats.totalShows}</p>
            <p className="text-sm text-muted-foreground">Total in watchlist</p>
          </div>

          <div className="bg-card rounded-lg p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <Star className="w-8 h-8 text-yellow-500" />
              <h3 className="text-lg font-semibold">Average Rating</h3>
            </div>
            <p className="text-3xl font-bold">{stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'N/A'}</p>
            <p className="text-sm text-muted-foreground">Your ratings</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Watch History Chart */}
          <div className="bg-card rounded-lg p-6 border">
            <h2 className="text-2xl font-bold mb-4">Watch History</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={watchHistoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="shows" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Distribution Pie Chart */}
          <div className="bg-card rounded-lg p-6 border">
            <h2 className="text-2xl font-bold mb-4">Watch Status Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value = 0 }) => {
                      const val = Number(value) || 0;
                      const total = statusData.reduce((sum, item) => sum + item.value, 0);
                      const percentage = total > 0 ? ((val / total) * 100).toFixed(0) : '0';
                      return `${name} ${percentage}%`;
                    }}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Genre Preferences Bar Chart */}
        <div className="bg-card rounded-lg p-6 border mb-8">
          <h2 className="text-2xl font-bold mb-4">Top Genres</h2>
          {genreData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="genre" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted-foreground">No genre data available</p>
          )}
        </div>

        {/* Watch Time Over Time Chart */}
        <div className="bg-card rounded-lg p-6 border mb-8">
          <h2 className="text-2xl font-bold mb-4">Watch Time Over Time</h2>
          {watchTimeData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={watchTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [formatWatchTime(Number(value)), 'Watch Time']} />
                  <Line type="monotone" dataKey="minutes" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted-foreground">No watch time data available</p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-lg p-6 border mb-8">
          <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
          {stats.recentActivity.length > 0 ? (
            <div className="space-y-4">
              {stats.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                  <div>
                    <h3 className="font-semibold">{activity.showTitle}</h3>
                    <p className="text-sm text-muted-foreground">
                      Status: {activity.status} • Episodes: {activity.episodesWatched}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {formatDate(activity.updatedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No recent activity</p>
          )}
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card rounded-lg p-6 border text-center">
            <Activity className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Currently Watching</h3>
            <p className="text-3xl font-bold">{stats.currentlyWatching}</p>
          </div>

          <div className="bg-card rounded-lg p-6 border text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Completed Shows</h3>
            <p className="text-3xl font-bold">{stats.completedShows}</p>
          </div>

          <div className="bg-card rounded-lg p-6 border text-center">
            <Star className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Total Ratings</h3>
            <p className="text-3xl font-bold">{stats.ratingsCount + stats.reviewsCount}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
