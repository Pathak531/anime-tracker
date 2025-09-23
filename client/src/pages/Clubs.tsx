import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../utils/api'
import {
  Users,
  Plus,
  Search,
  MessageSquare,
  Settings,
  UserPlus,
  Hash,
  Loader2
} from 'lucide-react'

interface Club {
  _id: string
  name: string
  description: string
  category: string
  isPrivate: boolean
  memberCount: number
  postCount: number
  lastActivity: string
  coverImage: string
  creator?: {
    _id: string;
    username: string
  }
  members: Array<{
    user: string | { _id: string; username: string }
    role: string
  }>
  role?: string
}

interface Discussion {
  _id: string
  title: string
  author: {
    username: string
  }
  club: {
    name: string
  }
  replyCount: number
  lastReply: string
  isPinned: boolean
}

export default function Clubs() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'discover' | 'my-clubs' | 'create'>('discover')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [clubs, setClubs] = useState<Club[]>([])
  const [myClubs, setMyClubs] = useState<Club[]>([])
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [editingClub, setEditingClub] = useState<Club | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deletingClubId, setDeletingClubId] = useState<string | null>(null)

  const categories = ['all', 'anime', 'tv-series', 'genre', 'manga', 'movies']
  const placeholderClub = 'https://placehold.co/600x200?text=Club+Cover'

  // Fetch clubs on component mount and when search/filter changes
  useEffect(() => {
    if (activeTab === 'discover') {
      fetchClubs()
    }
  }, [activeTab, searchQuery, selectedCategory])

  // Fetch user's clubs when my-clubs tab is active
  useEffect(() => {
    if (activeTab === 'my-clubs' && user) {
      fetchMyClubs()
    }
  }, [activeTab, user])

  // Fetch discussions
  useEffect(() => {
    fetchDiscussions()
  }, [])

  const fetchClubs = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (selectedCategory !== 'all') params.append('category', selectedCategory)

      const response = await api.get(`/clubs?${params}`)
      setClubs((response.data as { clubs: Club[] })?.clubs || [])
    } catch (err: any) {
      setError('Failed to load clubs')
      console.error('Error fetching clubs:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchMyClubs = async () => {
    try {
      setLoading(true)
      const response = await api.get('/clubs/user/my-clubs')
      setMyClubs((response.data as { clubs: Club[] }).clubs)
    } catch (err: any) {
      setError('Failed to load your clubs')
      console.error('Error fetching my clubs:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchDiscussions = async () => {
    try {
      const response = await api.get('/discussions')
      setDiscussions((response.data as { discussions: Discussion[] }).discussions)
    } catch (err: any) {
      console.error('Error fetching discussions:', err)
    }
  }

  const handleJoinClub = async (clubId: string) => {
    try {
      setActionLoading(clubId)
      await api.put(`/clubs/${clubId}/join`)

      // Update local state
      setClubs(prev => prev.map(club =>
        club._id === clubId
          ? { ...club, memberCount: club.memberCount + 1 }
          : club
      ))

      // Refresh data
      await fetchMyClubs()
      await fetchClubs()
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to join club'

      // Handle specific error cases
      if (err.response?.status === 400 && errorMessage.includes('Already a member')) {
        // User is already a member, refresh data to sync state
        await fetchMyClubs()
        await fetchClubs()
        setError('You are already a member of this club')
      } else if (err.response?.status === 403) {
        setError('This club is private and requires an invitation to join')
      } else {
        setError(errorMessage)
      }
    } finally {
      setActionLoading(null)
    }
  }

  const handleLeaveClub = async (clubId: string) => {
    try {
      setActionLoading(clubId)
      await api.put(`/clubs/${clubId}/leave`)

      // Update local state
      setClubs(prev => prev.map(club =>
        club._id === clubId
          ? { ...club, memberCount: Math.max(0, club.memberCount - 1) }
          : club
      ))

      // Refresh data
      await fetchMyClubs()
      await fetchClubs()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to leave club')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    const clubData = {
      name: formData.get('name'),
      description: formData.get('description'),
      category: formData.get('category'),
      isPrivate: formData.get('isPrivate') === 'on',
      coverImage: formData.get('coverImage')
    }

    try {
      setActionLoading('create')
      await api.post('/clubs', clubData)
      setActiveTab('my-clubs')
      await fetchMyClubs()
      await fetchClubs()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create club')
    } finally {
      setActionLoading(null)
    }
  }



  const handleViewDiscussions = (clubId: string) => {
    navigate(`/discussions?clubId=${clubId}`)
  }

  const handleOpenEdit = (club: Club) => {
    setEditingClub(club)
    setShowEditModal(true)
  }

  const handleUpdateClub = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingClub) return
    try {
      setActionLoading('update')
      const formData = new FormData(e.target as HTMLFormElement)
      const payload: any = {
        name: formData.get('name'),
        description: formData.get('description'),
        category: formData.get('category'),
        isPrivate: formData.get('isPrivate') === 'on',
        coverImage: formData.get('coverImage')
      }
      await api.put(`/clubs/${editingClub._id}`, payload)
      setShowEditModal(false)
      setEditingClub(null)
      await fetchMyClubs()
      await fetchClubs()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update club')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteClub = async (clubId: string) => {
    try {
      setActionLoading('delete')
      await api.delete(`/clubs/${clubId}`)
      setDeletingClubId(null)
      await fetchMyClubs()
      await fetchClubs()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete club')
    } finally {
      setActionLoading(null)
    }
  }

  const isMember = (club: Club) => {
    if (!user) return false;
    // First, check if the club is in the user's list of joined clubs.
    if (myClubs.some(myClub => myClub._id === club._id)) {
      return true;
    }
    // As a fallback (for discover tab), check the members array defensively.
    return club.members?.some(member => member && (typeof member.user === 'object' ? member.user?._id : member.user) === user.id) || false;
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
          <button
            onClick={() => setError('')}
            className="float-right ml-2 text-red-500 hover:text-red-700"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Community Clubs</h1>
          <p className="card-description">
            Join discussions and connect with other fans • {clubs.length} clubs available
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('discover')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'discover'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Discover
        </button>
        <button
          onClick={() => setActiveTab('my-clubs')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'my-clubs'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          My Clubs ({myClubs.length})
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'create'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Plus className="w-4 h-4 inline mr-1" />
          Create
        </button>
      </div>

      {/* Discover Tab */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="card">
            <div className="card-content">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search clubs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-10 w-full"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input min-w-[140px]"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Clubs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubs.map((club: Club) => (
              <div key={club._id} className="card group hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={(club.coverImage && club.coverImage.startsWith('http')) ? club.coverImage : placeholderClub}
                    alt={club.name}
                    className="w-full h-32 object-cover rounded-t-lg"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = placeholderClub
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <div className="bg-black/70 text-white px-2 py-1 rounded text-xs">
                      {club.category}
                    </div>
                  </div>
                  {club.isPrivate && (
                    <div className="absolute top-2 left-2">
                      <div className="bg-red-600 text-white px-2 py-1 rounded text-xs">
                        Private
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {club.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {club.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{club.memberCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>{club.postCount}</span>
                      </div>
                    </div>
                    <span>{club.lastActivity}</span>
                  </div>

                  {isMember(club) ? (
                    <button
                      onClick={() => handleLeaveClub(club._id)}
                      disabled={actionLoading === club._id}
                      className="w-full btn-outline text-sm disabled:opacity-50"
                    >
                      {actionLoading === club._id ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      ) : null}
                      Leave Club
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinClub(club._id)}
                      disabled={actionLoading === club._id}
                      className="w-full btn-primary text-sm disabled:opacity-50"
                    >
                      {actionLoading === club._id ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      ) : (
                        <UserPlus className="w-4 h-4 mr-1" />
                      )}
                      Join Club
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {clubs.length === 0 && !loading && (
            <div className="card">
              <div className="card-content text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No clubs found
                </h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or filters
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="card">
              <div className="card-content text-center py-12">
                <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading clubs...</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* My Clubs Tab */}
      {activeTab === 'my-clubs' && (
        <div className="space-y-6">
          {myClubs.length === 0 ? (
            <div className="card">
              <div className="card-content text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Users className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No clubs joined yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Join your first club to start participating in discussions
                </p>
                <button
                  onClick={() => setActiveTab('discover')}
                  className="btn-primary"
                >
                  Discover Clubs
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {myClubs.map((club: Club) => (
                <div key={club._id} className="card">
                  <div className="card-content">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-foreground">{club.name}</h3>
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {club.category}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {club.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{club.memberCount} members</span>
                          <span>{club.postCount} posts</span>
                          <span>Last activity: {club.lastActivity}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDiscussions(club._id)}
                          className="btn-outline text-sm hover:bg-accent"
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          View Discussions
                        </button>
                        <button
                          onClick={() => handleOpenEdit(club)}
                          className="btn-outline text-sm hover:bg-accent"
                          // Show only if the current user is the creator
                          hidden={user?.id !== club.creator?._id}
                        >
                          <Settings className="w-4 h-4 mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeletingClubId(club._id)}
                          className="btn-outline text-sm hover:bg-red-50 text-red-600"
                          // Show only if the current user is the creator
                          hidden={user?.id !== club.creator?._id}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Club Tab */}
      {activeTab === 'create' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Create New Club</h2>
              <p className="card-description">
                Start your own community for discussing shows
              </p>
            </div>
            <div className="card-content">
              <form onSubmit={handleCreateClub} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Club Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter club name"
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Describe your club"
                    rows={3}
                    className="input w-full resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Category
                  </label>
                  <select name="category" className="input w-full">
                    <option value="anime">Anime</option>
                    <option value="tv-series">TV Series</option>
                    <option value="genre">Genre Specific</option>
                    <option value="manga">Manga</option>
                    <option value="movies">Movies</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Cover Image URL (Google Drive or image URL)
                  </label>
                  <input
                    type="url"
                    name="coverImage"
                    placeholder="Paste Google Drive share link or image URL"
                    className="input w-full"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    For Google Drive, set sharing to "Anyone with the link". We will convert it for direct display.
                  </p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isPrivate"
                    id="is-private"
                    className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
                  />
                  <label htmlFor="is-private" className="ml-2 block text-sm text-muted-foreground">
                    Make this club private (invite only)
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={actionLoading === 'create'}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {actionLoading === 'create' ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Create Club
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('discover')}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Recent Discussions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Discussions</h2>
          <p className="card-description">
            Latest conversations across all clubs
          </p>
        </div>
        <div className="card-content">
          <div className="space-y-4">
            {discussions.map((discussion: Discussion) => (
              <div key={discussion._id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Hash className="w-4 h-4 text-primary" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-foreground truncate">
                      {discussion.title}
                    </h4>
                    {discussion.isPinned && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                        Pinned
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>by {discussion.author?.username || 'Unknown'}</span>
                    <span>{discussion.replyCount} replies</span>
                    <span>{discussion.lastReply}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    {/* Edit Club Modal */}
      {showEditModal && editingClub && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Edit Club</h3>
            <form onSubmit={handleUpdateClub} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Club Name</label>
                <input name="name" type="text" defaultValue={editingClub.name} className="input w-full" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                <textarea name="description" defaultValue={editingClub.description} rows={3} className="input w-full resize-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                <select name="category" defaultValue={editingClub.category} className="input w-full">
                  <option value="anime">Anime</option>
                  <option value="tv-series">TV Series</option>
                  <option value="genre">Genre Specific</option>
                  <option value="manga">Manga</option>
                  <option value="movies">Movies</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Cover Image URL</label>
                <input name="coverImage" type="url" defaultValue={editingClub.coverImage} className="input w-full" />
                <p className="text-xs text-muted-foreground mt-1">Google Drive links are supported; we will convert them for direct display.</p>
              </div>
              <div className="flex items-center">
                <input type="checkbox" name="isPrivate" id="edit-is-private" defaultChecked={editingClub.isPrivate} className="h-4 w-4 text-primary focus:ring-primary border-border rounded" />
                <label htmlFor="edit-is-private" className="ml-2 block text-sm text-muted-foreground">Private (invite only)</label>
              </div>

              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => { setShowEditModal(false); setEditingClub(null); }} className="btn-outline">Cancel</button>
                <button type="submit" disabled={actionLoading === 'update'} className="btn-primary disabled:opacity-50">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingClubId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">Delete Club</h3>
            <p className="text-sm text-muted-foreground mb-4">This action cannot be undone. Are you sure you want to delete this club?</p>
            <div className="flex gap-3 justify-end">
              <button className="btn-outline" onClick={() => setDeletingClubId(null)}>Cancel</button>
              <button className="btn-outline text-red-600 hover:bg-red-50" disabled={actionLoading === 'delete'} onClick={() => handleDeleteClub(deletingClubId!)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
