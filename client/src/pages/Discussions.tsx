import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../utils/api'
import PollCard from '../components/Polls/PollCard'
import PollForm from '../components/Polls/PollForm'
import {
  MessageSquare,
  Plus,
  Eye,
  EyeOff,
  AlertTriangle,
  Send,
  Loader2,
  ArrowLeft,
  Pin,
  Lock,
  BarChart3
} from 'lucide-react'

// API Response Types
interface ClubResponse {
  club: Club
}

interface DiscussionsResponse {
  discussions: Discussion[]
}

interface DiscussionResponse {
  discussion: Discussion
}

interface PollsResponse {
  polls: any[]
}

interface Discussion {
  _id: string
  title: string
  content: string
  hasSpoilers: boolean
  author?: {
    username: string
  }
  club: {
    name: string
  }
  isPinned: boolean
  isLocked: boolean
  replies: Array<{
    _id: string
    author?: {
      username: string
    }
    content: string
    hasSpoilers: boolean
    createdAt: string
  }>
  replyCount: number
  lastReply: string
  views: number
  createdAt: string
}

interface Club {
  _id: string
  name: string
  memberCount?: number
  isPrivate: boolean
}

interface ClubMember {
  user: {
    _id: string;
    username: string;
    isWatchlistPublic: boolean;
  };
  role: 'member' | 'admin';
  joinedAt: string;
}

export default function Discussions() {
  const [searchParams] = useSearchParams()
  const clubId = searchParams.get('clubId')
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null)
  const [club, setClub] = useState<Club | null>(null)
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showPollForm, setShowPollForm] = useState(false)
  const [showSpoilers, setShowSpoilers] = useState<Record<string, boolean>>({})
  const [polls, setPolls] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('discussions');

  // Form states
  const [newDiscussionTitle, setNewDiscussionTitle] = useState('')
  const [newDiscussionContent, setNewDiscussionContent] = useState('')
  const [newDiscussionHasSpoilers, setNewDiscussionHasSpoilers] = useState(false)
  const [newReplyContent, setNewReplyContent] = useState('')
  const [newReplyHasSpoilers, setNewReplyHasSpoilers] = useState(false)

  useEffect(() => {
    if (clubId) {
      fetchClub()
      if (activeTab === 'discussions') {
        fetchDiscussions();
        fetchPolls();
      } else if (activeTab === 'members') {
        fetchMembers();
      }
    }
  }, [clubId])

  const fetchClub = async () => {
    if (!clubId) return
    try {
      const response = await api.get<ClubResponse>(`/clubs/${clubId}`)
      setClub(response.data.club)
    } catch (err: any) {
      console.error('Error fetching club:', err)
    }
  }

  const fetchDiscussions = async () => {
    if (!clubId) return
    try {
      setLoading(true)
      const response = await api.get<DiscussionsResponse>(`/discussions/club/${clubId}`)
      setDiscussions(response.data.discussions)
    } catch (err: any) {
      setError('Failed to load discussions')
      console.error('Error fetching discussions:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchDiscussionDetails = async (discussionId: string) => {
    try {
      setLoading(true)
      const response = await api.get<DiscussionResponse>(`/discussions/${discussionId}`)
      setSelectedDiscussion(response.data.discussion)
    } catch (err: any) {
      setError('Failed to load discussion details')
      console.error('Error fetching discussion details:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchMembers = async () => {
    if (!clubId) return;
    try {
      setLoading(true);
      const response = await api.get(`/clubs/${clubId}/members`);
      setMembers((response.data as any).members || []);
    } catch (err) {
      console.error('Error fetching club members:', err);
    } finally { setLoading(false); }
  }

  const handleCreateDiscussion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clubId) return

    try {
      setActionLoading('create-discussion')
      await api.post('/discussions', {
        clubId,
        title: newDiscussionTitle,
        content: newDiscussionContent,
        hasSpoilers: newDiscussionHasSpoilers
      })

      // Reset form
      setNewDiscussionTitle('')
      setNewDiscussionContent('')
      setNewDiscussionHasSpoilers(false)
      setShowCreateForm(false)

      // Refresh discussions
      await fetchDiscussions()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create discussion')
    } finally {
      setActionLoading(null)
    }
  }

  const handleAddReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDiscussion) return

    try {
      setActionLoading('add-reply')
      await api.post(`/discussions/${selectedDiscussion._id}/reply`, {
        content: newReplyContent,
        hasSpoilers: newReplyHasSpoilers
      })

      // Reset form
      setNewReplyContent('')
      setNewReplyHasSpoilers(false)

      // Refresh discussion details
      await fetchDiscussionDetails(selectedDiscussion._id)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add reply')
    } finally {
      setActionLoading(null)
    }
  }

  const toggleSpoilerVisibility = (contentId: string) => {
    setShowSpoilers(prev => ({
      ...prev,
      [contentId]: !prev[contentId]
    }))
  }

  const fetchPolls = async () => {
    if (!clubId) return
    try {
      const response = await api.get<PollsResponse>(`/polls/club/${clubId}`)
      setPolls(response.data.polls)
    } catch (err: any) {
      console.error('Error fetching polls:', err)
    }
  }
  
  useEffect(() => {
    if (clubId) {
      fetchPolls()
    }
  }, [clubId])

  const SpoilerContent = ({
    content,
    hasSpoilers,
    contentId
  }: {
    content: string
    hasSpoilers: boolean
    contentId: string
  }) => {
    const isVisible = showSpoilers[contentId]

    if (!hasSpoilers) {
      return <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
    }

    return (
      <div className="space-y-2">
        {!isVisible ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800 mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Spoiler Alert</span>
            </div>
            <p className="text-sm text-yellow-700 mb-3">
              This content may contain spoilers. Click below to reveal.
            </p>
            <button
              onClick={() => toggleSpoilerVisibility(contentId)}
              className="flex items-center gap-2 px-3 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded text-sm transition-colors"
            >
              <Eye className="w-4 h-4" />
              Show Content
            </button>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-gray-600">
                <EyeOff className="w-4 h-4" />
                <span className="text-sm font-medium">Spoiler Content</span>
              </div>
              <button
                onClick={() => toggleSpoilerVisibility(contentId)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Hide
              </button>
            </div>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
          </div>
        )}
      </div>
    )
  }

  if (!clubId) {
    return (
      <div className="card">
        <div className="card-content text-center py-12">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No Club Selected
          </h3>
          <p className="text-muted-foreground">
            Please select a club to view discussions
          </p>
        </div>
      </div>
    )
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="card-title flex items-center gap-2">
                {selectedDiscussion ? (
                  <>
                    <button
                      onClick={() => setSelectedDiscussion(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    {selectedDiscussion.title}
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-5 h-5" />
                    {club?.name} Discussions
                  </>
                )}
              </h1>
              <p className="card-description">
                {selectedDiscussion
                  ? `Discussion in ${club?.name}`
                  : `Community discussions • ${discussions.length} discussions`
                }
              </p>
            </div>
            {!selectedDiscussion && (
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Discussion
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs for Discussions/Members */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('discussions')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'discussions'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            Discussions
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'members'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            Members ({members.length || club?.memberCount || 0})
          </button>
        </nav>
      </div>

      {/* Create Discussion Form */}
      {showCreateForm && !selectedDiscussion && (
        <div className="card">
          <div className="card-content">
            <form onSubmit={handleCreateDiscussion} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Discussion Title
                </label>
                <input
                  type="text"
                  value={newDiscussionTitle}
                  onChange={(e) => setNewDiscussionTitle(e.target.value)}
                  placeholder="Enter discussion title"
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Content
                </label>
                <textarea
                  value={newDiscussionContent}
                  onChange={(e) => setNewDiscussionContent(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={6}
                  className="input w-full resize-none"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="discussion-spoilers"
                  checked={newDiscussionHasSpoilers}
                  onChange={(e) => setNewDiscussionHasSpoilers(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
                />
                <label htmlFor="discussion-spoilers" className="ml-2 block text-sm text-muted-foreground">
                  This post contains spoilers
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={actionLoading === 'create-discussion'}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {actionLoading === 'create-discussion' ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Create Discussion
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Poll Form */}
      {showPollForm && !selectedDiscussion && (
        <PollForm
          clubId={clubId!}
          onPollCreated={() => {
            setShowPollForm(false)
            fetchPolls()
          }}
          onCancel={() => setShowPollForm(false)}
        />
      )}

      {/* Main Content Area */}
      {activeTab === 'discussions' && (
        <div className="space-y-6">
          {/* Polls Section */}
          {!selectedDiscussion && polls.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Active Polls
                </h2>
                <button
                  onClick={() => setShowPollForm(!showPollForm)}
                  className="btn-outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Poll
                </button>
              </div>
    
              <div className="space-y-4">
                {polls.map((poll: any) => (
                  <PollCard
                    key={poll._id}
                    poll={poll}
                    onRefresh={fetchPolls}
                  />
                ))}
              </div>
            </div>
          )}
    
          {/* Create Poll Button (when no polls exist) */}
          {!selectedDiscussion && polls.length === 0 && !loading && (
            <div className="card">
              <div className="card-content text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No polls yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Start a poll to engage your club members
                </p>
                <button
                  onClick={() => setShowPollForm(true)}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Poll
                </button>
              </div>
            </div>
          )}
    
          {/* Discussion List */}
          {!selectedDiscussion && (
            <div className="space-y-4">
              {discussions.map((discussion) => (
                <div
                  key={discussion._id}
                  className="card hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => fetchDiscussionDetails(discussion._id)}
                >
                  <div className="card-content">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-foreground hover:text-primary transition-colors">
                            {discussion.title}
                          </h3>
                          {discussion.isPinned && (
                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded flex items-center gap-1">
                              <Pin className="w-3 h-3" />
                              Pinned
                            </span>
                          )}
                          {discussion.isLocked && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Locked
                            </span>
                          )}
                          {discussion.hasSpoilers && (
                            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Spoilers
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>by {discussion.author?.username ?? 'Unknown User'}</span>
                          <span>{discussion.replyCount} replies</span>
                          <span>{discussion.views} views</span>
                          <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
    
                    {/* Preview content with spoiler protection */}
                    <div className="mt-3">
                      <SpoilerContent
                        content={discussion.content.length > 200
                          ? discussion.content.substring(0, 200) + '...'
                          : discussion.content
                        }
                        hasSpoilers={discussion.hasSpoilers}
                        contentId={`discussion-${discussion._id}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
    
              {discussions.length === 0 && !loading && (
                <div className="card">
                  <div className="card-content text-center py-12">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      No discussions yet
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Be the first to start a conversation in this club
                    </p>
                    <button
                      onClick={() => setShowCreateForm(true)}
                      className="btn-primary"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Start Discussion
                    </button>
                  </div>
                </div>
              )}
    
              {loading && (
                <div className="card">
                  <div className="card-content text-center py-12">
                    <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
                    <p className="text-muted-foreground">Loading discussions...</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="card">
          <div className="card-content">
          <div className="space-y-4">
            {members.map(({ user: member, role }) => (
              <div key={member._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-lg font-medium text-primary">{member.username.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{member.username}</p>
                    <p className="text-xs text-muted-foreground capitalize">{role}</p>
                  </div>
                </div>
                {member.isWatchlistPublic && (
                  <Link to={`/watchlist/${member.username}`} className="btn-outline text-sm">
                    View Watchlist
                  </Link>
                )}
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* Discussion Detail View */}
      {selectedDiscussion && (
        <div className="space-y-6">
          {/* Main Discussion */}
          <div className="card">
            <div className="card-content">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold text-foreground">
                    {selectedDiscussion.title}
                  </h2>
                  {selectedDiscussion.isPinned && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded flex items-center gap-1">
                      <Pin className="w-3 h-3" />
                      Pinned
                    </span>
                  )}
                  {selectedDiscussion.isLocked && (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(selectedDiscussion.createdAt).toLocaleDateString()}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span>by {selectedDiscussion.author?.username ?? 'Unknown User'}</span>
                <span>{selectedDiscussion.views} views</span>
              </div>

              <SpoilerContent
                content={selectedDiscussion.content}
                hasSpoilers={selectedDiscussion.hasSpoilers}
                contentId={`main-discussion-${selectedDiscussion._id}`}
              />
            </div>
          </div>

          {/* Replies */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              Replies ({selectedDiscussion.replies.length})
            </h3>

            {selectedDiscussion.replies.map((reply) => (
              <div key={reply._id} className="card">
                <div className="card-content">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                          {reply.author?.username ? reply.author.username.charAt(0).toUpperCase() : 'U'}
                        </span>
                      </div>
                      <span className="font-medium text-foreground">
                        {reply.author?.username ?? 'Unknown User'}
                      </span>
                      {reply.hasSpoilers && (
                        <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Spoilers
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(reply.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <SpoilerContent
                    content={reply.content}
                    hasSpoilers={reply.hasSpoilers}
                    contentId={`reply-${reply._id}`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Add Reply Form */}
          {!selectedDiscussion.isLocked && (
            <div className="card">
              <div className="card-content">
                <h4 className="text-lg font-semibold text-foreground mb-4">
                  Add Reply
                </h4>
                <form onSubmit={handleAddReply} className="space-y-4">
                  <div>
                    <textarea
                      value={newReplyContent}
                      onChange={(e) => setNewReplyContent(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows={4}
                      className="input w-full resize-none"
                      required
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="reply-spoilers"
                      checked={newReplyHasSpoilers}
                      onChange={(e) => setNewReplyHasSpoilers(e.target.checked)}
                      className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
                    />
                    <label htmlFor="reply-spoilers" className="ml-2 block text-sm text-muted-foreground">
                      This reply contains spoilers
                    </label>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={actionLoading === 'add-reply'}
                      className="btn-primary disabled:opacity-50"
                    >
                      {actionLoading === 'add-reply' ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Post Reply
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
