import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Users, Search, UserPlus, Copy, MessageSquare } from 'lucide-react'
import api from '../../lib/api'
import watchlistApi from '../../utils/watchlistApi'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  itemId: string
  currentSharedWith: string[]
  onShare: (userIds: string[]) => void
}

interface User {
  _id: string
  username: string
}

export default function ShareModal({ isOpen, onClose, itemId, currentSharedWith, onShare }: ShareModalProps) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<string[]>(currentSharedWith)
  const [sharing, setSharing] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setSelectedUsers(currentSharedWith)
      setSearchQuery('') // Reset search query when modal opens
      fetchUsers('') // Fetch all users immediately when modal opens
    }
  }, [isOpen, currentSharedWith])

  const fetchUsers = async (query: string = '') => {
    try {
      setLoading(true)
      const response = await api.get('/users/search', {
        params: { query: query.trim() }
      });
      const usersData = (response.data as any).users || [];
      setUsers(usersData);
    } catch (error) {
      console.error('Failed to fetch users:', error)
      setUsers([]);
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      const debounceTimer = setTimeout(() => {
        fetchUsers(searchQuery);
      }, 300); // Debounce to avoid excessive API calls while typing
      return () => clearTimeout(debounceTimer);
    }
  }, [searchQuery, isOpen]);

  const handleUserToggle = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleShare = async () => {
    try {
      setSharing(true)
      await watchlistApi.shareWatchlistItem(itemId, selectedUsers)
      onShare(selectedUsers)
      onClose()
    } catch (error) {
      console.error('Failed to share item:', error)
      alert('Failed to share item')
    } finally {
      setSharing(false)
    }
  }

  const handleCopyLink = () => {
    // This assumes a structure for viewing a single item.
    // You might need to adjust this URL based on your routing.
    const link = `${window.location.origin}/item/${itemId}`;
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
  };

  const handleShareToClub = () => {
    // This will navigate to the discussions page with pre-filled content
    // to create a new discussion about this item.
    const shareContent = `Check out this show I'm tracking: ${window.location.origin}/item/${itemId}`;
    navigate(`/discussions?new=true&content=${encodeURIComponent(shareContent)}`);
  };

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            Share with Friends
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground border-border"
            />
          </div>

          <div className="max-h-64 overflow-y-auto">
            {loading ? (
              <div className="text-center py-4 text-muted-foreground">
                Loading users...
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                {searchQuery ? 'No users found' : 'No users available'}
              </div>
            ) : (
              <div className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="font-medium">{user.username}</span>
                    </div>
                    <button
                      onClick={() => handleUserToggle(user._id)}
                      className={`p-1 rounded transition-colors ${
                        selectedUsers.includes(user._id)
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between p-6 border-t">
          <div className="flex items-center gap-2">
            <button onClick={handleCopyLink} className="btn-outline text-sm flex items-center gap-2">
              <Copy className="w-4 h-4" />
              Copy Link
            </button>
            <button onClick={handleShareToClub} className="btn-outline text-sm flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Share to Club
            </button>
          </div>

          <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {sharing ? 'Sharing...' : 'Share'}
          </button>
          </div>
        </div>
      </div>
    </div>
  )
}
