import { useState, useEffect } from 'react'
import api from '../../lib/api'

type SpoilerReport = {
  _id: string
  content: string
  contentType: string // 'review', 'discussion', 'comment'
  author: { username: string }
  reportedBy: { username: string }
  reason: string
  createdAt: string
  isResolved: boolean
}

type SpamReport = {
  _id: string
  content: string
  contentType: string
  author: { username: string }
  reportedBy: { username: string }
  reason: string
  createdAt: string
  isResolved: boolean
}

export default function SpoilerSafety() {
  const [activeTab, setActiveTab] = useState('spoilers')
  const [spoilerReports, setSpoilerReports] = useState<SpoilerReport[]>([])
  const [spamReports, setSpamReports] = useState<SpamReport[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchSpoilerReports = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/spoiler-reports')
      setSpoilerReports((response.data as any).reports || [])
    } catch (err: any) {
      setError('Failed to load spoiler reports')
    } finally {
      setLoading(false)
    }
  }

  const fetchSpamReports = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/spam-reports')
      setSpamReports((response.data as any).reports || [])
    } catch (err: any) {
      setError('Failed to load spam reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'spoilers') fetchSpoilerReports()
    else if (activeTab === 'spam') fetchSpamReports()
  }, [activeTab])

  const handleResolveReport = async (id: string, type: 'spoiler' | 'spam') => {
    try {
      await api.put(`/admin/${type}-reports/${id}/resolve`)
      if (type === 'spoiler') fetchSpoilerReports()
      else fetchSpamReports()
    } catch (err: any) {
      setError('Failed to resolve report')
    }
  }

  const handleDeleteContent = async (id: string, type: 'spoiler' | 'spam') => {
    if (!confirm('Are you sure you want to delete this content?')) return
    try {
      await api.delete(`/admin/${type}-reports/${id}/content`)
      if (type === 'spoiler') fetchSpoilerReports()
      else fetchSpamReports()
    } catch (err: any) {
      setError('Failed to delete content')
    }
  }

  const tabs = [
    { id: 'spoilers', label: 'Spoiler Reports' },
    { id: 'spam', label: 'Spam/Offensive Content' }
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Spoiler & Safety Controls</h2>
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

      {activeTab === 'spoilers' && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Spoiler Reports</h3>
          <p className="text-sm text-gray-600 mb-4">Check if content is incorrectly tagged as spoiler or contains unauthorized spoilers.</p>
          {loading ? (
            <p>Loading...</p>
          ) : spoilerReports.length === 0 ? (
            <p>No spoiler reports found.</p>
          ) : (
            <div className="space-y-4">
              {spoilerReports.filter(r => !r.isResolved).map(report => (
                <div key={report._id} className="border dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">Reported by {report.reportedBy.username}</p>
                      <p className="text-sm text-gray-600">
                        Content type: <span className="font-medium">{report.contentType}</span> by {report.author.username} • {new Date(report.createdAt).toLocaleString()}
                      </p>
                      <p className="text-sm">Reason: {report.reason}</p>
                      <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
                        <p className="text-sm italic">"{report.content}"</p>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2 ml-4">
                      <button
                        onClick={() => handleResolveReport(report._id, 'spoiler')}
                        className="px-3 py-1 rounded text-sm bg-green-500 text-white"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => handleDeleteContent(report._id, 'spoiler')}
                        className="px-3 py-1 rounded text-sm bg-red-500 text-white"
                      >
                        Delete Content
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'spam' && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Spam/Offensive Content Reports</h3>
          <p className="text-sm text-gray-600 mb-4">Auto-detection alerts for banned words, piracy links, or offensive content.</p>
          {loading ? (
            <p>Loading...</p>
          ) : spamReports.length === 0 ? (
            <p>No spam reports found.</p>
          ) : (
            <div className="space-y-4">
              {spamReports.filter(r => !r.isResolved).map(report => (
                <div key={report._id} className="border dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">Reported by {report.reportedBy.username}</p>
                      <p className="text-sm text-gray-600">
                        Content type: <span className="font-medium">{report.contentType}</span> by {report.author.username} • {new Date(report.createdAt).toLocaleString()}
                      </p>
                      <p className="text-sm">Reason: {report.reason}</p>
                      <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
                        <p className="text-sm italic">"{report.content}"</p>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2 ml-4">
                      <button
                        onClick={() => handleResolveReport(report._id, 'spam')}
                        className="px-3 py-1 rounded text-sm bg-green-500 text-white"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => handleDeleteContent(report._id, 'spam')}
                        className="px-3 py-1 rounded text-sm bg-red-500 text-white"
                      >
                        Delete Content
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
