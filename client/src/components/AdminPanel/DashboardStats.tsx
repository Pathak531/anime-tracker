import { useState, useEffect } from 'react'
import api from '../../lib/api'

interface DashboardStatsData {
  totalUsers: number
  activeUsersToday: number
  activeUsersWeek: number
  totalShows: number
  activeClubs: number
  activeDiscussions: number
  pendingReports: number
  recentFlagged: number
  popularGenres: { genre: string; percentage: number }[]
  userGrowth: { month: string; users: number }[]
  mostWatched: string
  topClub: string
}

export default function DashboardStats() {
  const [stats, setStats] = useState<DashboardStatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const statsRes = await api.get('/admin/stats')

      setStats(statsRes.data)
    } catch (err: any) {
      setError('Failed to load dashboard stats')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading dashboard stats...</div>
  if (error) return <div className="text-red-500">{error}</div>
  if (!stats) return <div>No stats available</div>

  return (
    <div className="space-y-6">
      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Users</h3>
          <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Active Today: {stats.activeUsersToday}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Shows</h3>
          <p className="text-2xl font-bold">{stats.totalShows.toLocaleString()}</p>
          <p className="text-sm text-gray-600">In Database</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Clubs</h3>
          <p className="text-2xl font-bold">{stats.activeClubs.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Active</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Discussions</h3>
          <p className="text-2xl font-bold">{stats.activeDiscussions.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Active</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Reports</h3>
          <p className="text-2xl font-bold">{stats.pendingReports}</p>
          <p className="text-sm text-gray-600">Pending Review</p>
        </div>
      </div>

      {/* Popular Genres and User Growth */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Popular Genres This Week</h3>
          <div className="space-y-2">
            {stats.popularGenres.map((item, index) => (
              <div key={index} className="flex justify-between">
                <span>{item.genre}</span>
                <span>{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">User Growth Over Time</h3>
          <div className="space-y-2">
            {stats.userGrowth.map((item, index) => (
              <div key={index} className="flex justify-between">
                <span>{item.month}</span>
                <span>{item.users} users</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Watched and Top Club */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-lg font-semibold">Most Watched Show</h3>
            <p className="text-xl">{stats.mostWatched}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Top Club</h3>
            <p className="text-xl">{stats.topClub}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
