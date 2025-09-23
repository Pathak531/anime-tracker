import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import api from '../../utils/api'
import {
  BarChart3,
  Users,
  Clock,
  Loader2,
  AlertCircle,
  User,
  CheckCircle
} from 'lucide-react'

interface PollOption {
  _id: string
  text: string
  voteCount: number
  percentage: number
}

interface Poll {
  _id: string
  title: string
  description?: string
  type: 'episode' | 'character' | 'storyline' | 'general'
  author: {
    username: string
  }
  options: PollOption[]
  isActive: boolean
  isAnonymous: boolean
  expiresAt?: string
  totalVotes: number
  allowMultipleVotes: boolean
  createdAt: string
  votedUsers?: string[]
  userVote?: string // Track which option the user voted for
}

interface PollCardProps {
  poll: Poll
  onVote?: (pollId: string, optionId: string) => void
  onRefresh?: () => void
}

export default function PollCard({ poll, onVote, onRefresh }: PollCardProps) {
  const { user } = useAuth()
  const [isVoting, setIsVoting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [userVotedOption, setUserVotedOption] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [error, setError] = useState('')

  // Check if user has already voted when component loads
  useEffect(() => {
    if (user && poll.votedUsers) {
      const userHasVoted = poll.votedUsers.includes(user.id)
      setHasVoted(userHasVoted)
    }
    if (poll.userVote) {
      setUserVotedOption(poll.userVote)
      setSelectedOption(poll.userVote)
    }
  }, [user, poll.votedUsers, poll.userVote])

  const handleVote = async (optionId: string) => {
    if (!user || isVoting) return

    // Frontend validation for active poll and expiration
    if (!poll.isActive) {
      setError('Poll is closed and cannot be voted on.')
      return
    }
    if (poll.expiresAt && new Date(poll.expiresAt) < new Date()) {
      setError('Poll has expired and cannot be voted on.')
      return
    }

    try {
      setIsVoting(true)
      setError('')

      // Prepare payload for voting
      const payload = { optionId }

      // Backend gets userId from auth middleware (req.user._id)
      // If backend requires clubId, add here
      // e.g., payload.clubId = poll.clubId (if available)

      console.log("Voting payload:", payload)

      const response = await api.post(`/polls/${poll._id}/vote`, payload) as { data: { message: string; poll?: Poll } }

      // Update local state with the returned poll data
      if (response.data.poll) {
        // The poll data is already updated with new percentages
        // We can update the component state or trigger a refresh
        setHasVoted(true)
        setUserVotedOption(optionId)
      } else {
        setHasVoted(true)
        setUserVotedOption(optionId)
      }

      if (onVote) {
        onVote(poll._id, optionId)
      }

      if (onRefresh) {
        onRefresh()
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; poll?: Poll } } }
      setError(error.response?.data?.message || 'Failed to vote')
    } finally {
      setIsVoting(false)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'episode': return 'bg-blue-100 text-blue-800'
      case 'character': return 'bg-green-100 text-green-800'
      case 'storyline': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const isExpired = poll.expiresAt && new Date(poll.expiresAt) < new Date()

  return (
    <div className="card">
      <div className="card-content pt-6">
        {/* Header */}
        <div className="max-w-prose mb-6">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-2xl font-semibold text-foreground">{poll.title}</h3>
            <span className={`text-xs px-2 py-1 rounded ${getTypeColor(poll.type)}`}>
              {poll.type}
            </span>
            {!poll.isActive && (
              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                Closed
              </span>
            )}
            {isExpired && (
              <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                Expired
              </span>
            )}
            {hasVoted && (
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Voted
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {poll.author.username}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {poll.totalVotes} votes
            </span>
            {poll.expiresAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {isExpired ? 'Expired' : `Ends ${new Date(poll.expiresAt).toLocaleDateString()}`}
              </span>
            )}
          </div>

          {/* Description */}
          {poll.description && (
            <p className="text-sm text-muted-foreground">{poll.description}</p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Options */}
        <form className="space-y-4">
          <fieldset className="space-y-4">
            <legend className="sr-only">Select an option</legend>

            {poll.options.map((option) => (
              <div key={option._id} className="flex items-center gap-4">
                {/* Voting Interface - Always show if poll is active and user can vote */}
                {poll.isActive && !isExpired && user && (
                  <label
                    htmlFor={`option-${option._id}`}
                    className={`relative block flex-1 overflow-hidden rounded border px-4 py-3 shadow-sm cursor-pointer transition-colors ${
                      selectedOption === option._id
                        ? 'border-primary bg-primary/5 ring-2 ring-primary'
                        : 'border-gray-300 hover:bg-accent'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        id={`option-${option._id}`}
                        name={`poll-${poll._id}`}
                        value={option._id}
                        checked={selectedOption === option._id}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        disabled={isVoting}
                        className="size-5 border-gray-300 shadow-sm"
                      />
                      <span className="font-medium text-foreground">{option.text}</span>
                      {userVotedOption === option._id && !poll.allowMultipleVotes && (
                        <CheckCircle className="w-4 h-4 text-primary ml-auto" />
                      )}
                    </div>
                  </label>
                )}

                {/* Results Display - Only show when poll is closed or expired */}
                {(!poll.isActive || isExpired || !user) && (
                  <label
                    htmlFor={`option-${option._id}`}
                    className={`relative block flex-1 overflow-hidden rounded border border-gray-300 px-4 py-3 shadow-sm ${userVotedOption === option._id ? 'ring-2 ring-primary bg-primary/5' : ''}`}
                  >
                    <div className="absolute inset-y-0 left-0 rounded bg-muted" style={{ width: `${option.percentage ?? 0}%` }}></div>

                    <div className="relative flex items-center gap-4">
                      <input
                        type="radio"
                        id={`option-${option._id}`}
                        name={`poll-${poll._id}`}
                        value={option._id}
                        checked={userVotedOption === option._id}
                        readOnly
                        className="size-5 border-gray-300 shadow-sm"
                      />
                      <span className="font-medium text-foreground">{option.text}</span>
                      {userVotedOption === option._id && (
                        <CheckCircle className="w-4 h-4 text-primary ml-auto" />
                      )}
                    </div>
                  </label>
                )}

                <span className="text-muted-foreground font-medium min-w-[3rem] text-right">
                  {typeof option.percentage === 'number' ? option.percentage.toFixed(1) : '0.0'}%
                </span>
              </div>
            ))}
          </fieldset>

          {/* Vote Button */}
          {poll.isActive && !isExpired && user && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => selectedOption && handleVote(selectedOption)}
                disabled={!selectedOption || isVoting}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isVoting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Voting...
                  </>
                ) : hasVoted && selectedOption !== userVotedOption ? (
                  'Change Vote'
                ) : (
                  'Vote'
                )}
              </button>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Created {new Date(poll.createdAt).toLocaleDateString()}</span>
            {poll.allowMultipleVotes && (
              <span className="text-primary">Multiple votes allowed</span>
            )}
            {poll.isAnonymous && (
              <span className="text-primary">Anonymous voting</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {poll.totalVotes} total votes
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
