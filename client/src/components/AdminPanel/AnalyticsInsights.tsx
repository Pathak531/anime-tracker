import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'

interface UserAnalytics {
  totalUsers: number;
  bannedUsers: number;
  newUsersLast30Days: number;
  activeUsersLast7Days: number;
}

interface ContentAnalytics {
  topWatched: { title: string; views: number }[]
  highestRated: { title: string; rating: number }[]
}

interface EngagementAnalytics {
  clubActivity: { club: string; activity: number }[]
  pollParticipation: { poll: string; votes: number }[]
}

export default function AnalyticsInsights() {
  const [activeTab, setActiveTab] = useState('user')
  const [userAnalytics, setUserAnalytics] = useState<UserAnalytics>({
    totalUsers: 0,
    bannedUsers: 0,
    newUsersLast30Days: 0,
    activeUsersLast7Days: 0,
  })
  const [contentAnalytics, setContentAnalytics] = useState<ContentAnalytics | null>(null)
  const [engagementAnalytics, setEngagementAnalytics] = useState<EngagementAnalytics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchUserAnalytics = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/analytics/user')
      setUserAnalytics(response.data as UserAnalytics)
    } catch (err: any) {
      setError('Failed to load user analytics')
    } finally {
      setLoading(false)
    }
  }

  const fetchContentAnalytics = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/analytics/content')
      setContentAnalytics(response.data as ContentAnalytics)
    } catch (err: any) {
      setError('Failed to load content analytics')
    } finally {
      setLoading(false)
    }
  }

  const fetchEngagementAnalytics = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/analytics/engagement')
      setEngagementAnalytics(response.data as EngagementAnalytics)
    } catch (err: any) {
      setError('Failed to load engagement analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'user') fetchUserAnalytics()
    else if (activeTab === 'content') fetchContentAnalytics()
    else if (activeTab === 'engagement') fetchEngagementAnalytics()
  }, [activeTab])

  const tabs = [
    { id: 'user', label: 'User Analytics' },
    { id: 'content', label: 'Content Analytics' },
    { id: 'engagement', label: 'Engagement Analytics' }
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Analytics & Insights</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}

      <div className="flex space-x-1 mb-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-t-lg ${
              activeTab === tab.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'user' && (
        <div>
          <h3 className="text-lg font-semibold mb-4">User Analytics</h3>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Total Users</h4>
                <p className="text-2xl font-bold">{userAnalytics.totalUsers}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Banned Users</h4>
                <p className="text-2xl font-bold">{userAnalytics.bannedUsers}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">New Users (Last 30 Days)</h4>
                <p className="text-2xl font-bold">{userAnalytics.newUsersLast30Days}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Active Users (Last 7 Days)</h4>
                <p className="text-2xl font-bold">{userAnalytics.activeUsersLast7Days}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'content' && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Content Analytics</h3>
          {loading ? (
            <p>Loading...</p>
          ) : contentAnalytics ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Top Watched Shows</h4>
                <ul className="space-y-2">
                  {contentAnalytics.topWatched.map((show, index) => (
                    <li key={index} className="flex justify-between">
                      <span>{show.title}</span>
                      <span>{show.views} views</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Highest Rated Shows</h4>
                <ul className="space-y-2">
                  {contentAnalytics.highestRated.map((show, index) => (
                    <li key={index} className="flex justify-between">
                      <span>{show.title}</span>
                      <span>{show.rating}/10</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p>No content analytics data available.</p>
          )}
        </div>
      )}

      {activeTab === 'engagement' && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Engagement Analytics</h3>
          {loading ? (
            <p>Loading...</p>
          ) : engagementAnalytics ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Club Activity Levels</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={engagementAnalytics.clubActivity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="club" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="activity" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h4 className="text-md font-semibold mb-2">Poll Participation</h4>
                <ul className="space-y-2">
                  {engagementAnalytics.pollParticipation.map((poll, index) => (
                    <li key={index} className="flex justify-between">
                      <span>{poll.poll}</span>
                      <span>{poll.votes} votes</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p>No engagement analytics data available.</p>
          )}
        </div>
      )}
    </div>
  )
}
