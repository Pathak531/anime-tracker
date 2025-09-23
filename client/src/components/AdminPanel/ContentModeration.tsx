import { useState, useEffect } from 'react'
import api from '../../lib/api'

type Review = {
  _id: string
  content: string
  user?: { username: string; isBanned?: boolean } | null
  show?: { title: string } | null
  rating: number
  createdAt: string
  updatedAt: string
  isReported?: boolean
}

type Club = {
  _id: string
  name: string
  description: string
  creator?: { username: string } | null
  memberCount: number
  discussionCount: number
  createdAt: string
  isApproved?: boolean
  activityLevel?: 'low' | 'medium' | 'high'
}

type Poll = {
  _id: string
  question: string
  options: string[]
  author?: { username: string } | null
  createdAt: string
  isReported?: boolean
  status: 'active' | 'ended' | 'reported'
  votes: number
}

export default function ContentModeration() {
  const [activeTab, setActiveTab] = useState('reviews')
  const [reviews, setReviews] = useState<Review[]>([])
  const [clubs, setClubs] = useState<Club[]>([])
  const [polls, setPolls] = useState<Poll[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reviewFilter, setReviewFilter] = useState<'all' | 'reported' | 'new'>('all')
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [editContent, setEditContent] = useState('')
  const [editRating, setEditRating] = useState(5)

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/reviews')
      setReviews((response.data as any).reviews || [])
    } catch (err: any) {
      setError('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }

  const fetchClubs = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/clubs')
      setClubs((response.data as any).clubs || [])
    } catch (err: any) {
      setError('Failed to load clubs')
    } finally {
      setLoading(false)
    }
  }

  const fetchPolls = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/polls')
      setPolls((response.data as any).polls || [])
    } catch (err: any) {
      setError('Failed to load polls')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'reviews') fetchReviews()
    else if (activeTab === 'discussions') fetchClubs()
    else if (activeTab === 'polls') fetchPolls()
  }, [activeTab])

  const handleApproveReview = async (id: string) => {
    try {
      await api.put(`/admin/reviews/${id}/approve`)
      fetchReviews()
    } catch (err: any) {
      setError('Failed to approve review')
    }
  }

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return
    try {
      await api.delete(`/admin/reviews/${id}`)
      fetchReviews()
    } catch (err: any) {
      setError('Failed to delete review')
    }
  }

  const startEditReview = (review: Review) => {
    setEditingReview(review)
    setEditContent(review.content)
    setEditRating(review.rating)
  }

  const cancelEdit = () => {
    setEditingReview(null)
    setEditContent('')
    setEditRating(5)
  }

  const handleEditReview = async () => {
    if (!editingReview) return

    try {
      await api.put(`/admin/reviews/${editingReview._id}`, {
        comment: editContent,
        rating: editRating
      })
      setEditingReview(null)
      setEditContent('')
      setEditRating(5)
      fetchReviews()
    } catch (err: any) {
      setError('Failed to update review')
    }
  }

  const handleApproveClub = async (id: string) => {
    try {
      await api.put(`/admin/clubs/${id}/approve`)
      fetchClubs()
    } catch (err: any) {
      setError('Failed to approve club')
    }
  }

  const handleDeleteClub = async (id: string) => {
    if (!confirm('Are you sure you want to delete this club?')) return
    try {
      await api.delete(`/admin/clubs/${id}`)
      fetchClubs()
    } catch (err: any) {
      setError('Failed to delete club')
    }
  }

  const handleMergeClub = async (_id: string) => {
    // Placeholder for merge functionality
    alert('Merge functionality to be implemented')
  }

  const handleDeletePoll = async (id: string) => {
    if (!confirm('Are you sure you want to delete this poll?')) return
    try {
      await api.delete(`/admin/polls/${id}`)
      fetchPolls()
    } catch (err: any) {
      setError('Failed to delete poll')
    }
  }

  const tabs = [
    { id: 'reviews', label: 'Reviews & Comments' },
    { id: 'discussions', label: 'Discussion Boards & Clubs' },
    { id: 'polls', label: 'Polls' }
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Content Moderation</h2>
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

      {activeTab === 'reviews' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Reviews & Comments</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1 rounded text-sm ${reviewFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                All
              </button>
              <button
                onClick={() => setReviewFilter('reported')}
                className={`px-3 py-1 rounded text-sm ${reviewFilter === 'reported' ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Reported
              </button>
              <button
                onClick={() => setReviewFilter('new')}
                className={`px-3 py-1 rounded text-sm ${reviewFilter === 'new' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                New
              </button>
            </div>
          </div>
          {loading ? (
            <p className="text-center text-gray-500 mt-10">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">No reviews found.</p>
          ) : (
            <div className="space-y-4">
              {reviews
                .filter(review => {
                  if (reviewFilter === 'all') return true;
                  if (reviewFilter === 'reported') return review.isReported;
                  if (reviewFilter === 'new') return new Date(review.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000);
                  return true;
                })
                .map(review => (
                  <div
                    key={review._id}
                    className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-600 shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          <span className="font-semibold text-purple-600">
                            {review.user?.username || 'Anonymous'}
                          </span>{' '}
                          reviewed{' '}
                          <span className="font-medium text-blue-600">
                            {review.show?.title || 'Unlisted Title'}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <span className="font-semibold text-amber-600">Rating: {review.rating}/5</span> • {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700 p-3 rounded-md border-l-4 border-blue-400 leading-relaxed mt-2 shadow-sm">
                          {review.content}
                        </p>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleApproveReview(review._id)}
                          className="px-3 py-1 rounded text-sm bg-green-500 hover:bg-green-600 text-white transition-colors shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => startEditReview(review)}
                          className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review._id)}
                          className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors shadow-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {editingReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-2xl w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Edit Review</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rating
                </label>
                <select
                  value={editRating}
                  onChange={(e) => setEditRating(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  {[1, 2, 3, 4, 5].map(num => (
                    <option key={num} value={num}>{num}/5</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Review Content
                </label>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical shadow-sm transition-colors duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter review content..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={cancelEdit}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEditReview}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'discussions' && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Discussion Boards & Clubs</h3>
          {loading ? (
            <p className="text-center text-gray-500 mt-10">Loading clubs...</p>
          ) : clubs.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">No clubs found.</p>
          ) : (
            <div className="space-y-4">
              {clubs.map(club => (
                <div key={club._id} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-600 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{club.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Owner: <span className="font-medium text-purple-600">{club.creator?.username || 'Anonymous'}</span> • Created: {new Date(club.createdAt).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">Members: {club.memberCount} • Discussions: {club.discussionCount} • Activity: <span className={`font-medium ${club.activityLevel === 'high' ? 'text-green-600' : club.activityLevel === 'medium' ? 'text-yellow-600' : 'text-red-600'}`}>{club.activityLevel ?? 'unknown'}</span></p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 bg-white dark:bg-gray-700 p-2 rounded border-l-4 border-green-400">{club.description}</p>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleApproveClub(club._id)}
                        className={`px-3 py-1 rounded text-sm transition-colors shadow-sm ${club.isApproved ? 'bg-gray-500 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                        disabled={club.isApproved}
                      >
                        {club.isApproved ? 'Approved' : 'Approve'}
                      </button>
                      <button
                        onClick={() => handleMergeClub(club._id)}
                        className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-sm"
                      >
                        Merge
                      </button>
                      <button
                        onClick={() => handleDeleteClub(club._id)}
                        className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors shadow-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'polls' && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Polls</h3>
          {loading ? (
            <p className="text-center text-gray-500 mt-10">Loading polls...</p>
          ) : polls.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">No polls found.</p>
          ) : (
            <div className="space-y-4">
              {polls.map(poll => (
                <div key={poll._id} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-600 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{poll.question}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">By <span className="font-medium text-purple-600">{poll.author?.username || 'Anonymous'}</span> • {new Date(poll.createdAt).toLocaleDateString()}</p>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Options:</p>
                        <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 p-2 rounded border-l-4 border-purple-400">
                          {poll.options.map((option, index) => (
                            <li key={index} className="leading-relaxed">{option}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        Status: <span className={`font-medium ${poll.status === 'active' ? 'text-green-600' : poll.status === 'ended' ? 'text-blue-600' : 'text-red-600'}`}>{poll.status}</span> • Votes: {poll.votes}
                      </p>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button className="px-3 py-1 rounded text-sm bg-green-500 hover:bg-green-600 text-white transition-colors shadow-sm">
                        Approve
                      </button>
                      <button
                        onClick={() => handleDeletePoll(poll._id)}
                        className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors shadow-sm"
                      >
                        Delete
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
