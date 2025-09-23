import { useState, useEffect } from 'react'
import { UserPlus, UserMinus, Loader2 } from 'lucide-react'
import followApi from '../../utils/followApi'

interface FollowButtonProps {
  userId: string
  username: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline'
}

export default function FollowButton({
  userId,
  username,
  size = 'md',
  variant = 'default'
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingStatus, setCheckingStatus] = useState(true)

  useEffect(() => {
    checkFollowStatus()
  }, [userId])

  const checkFollowStatus = async () => {
    try {
      const response = await followApi.getFollowStatus(userId)
      setIsFollowing(response.data?.isFollowing || false)
    } catch (error) {
      console.error('Failed to check follow status:', error)
    } finally {
      setCheckingStatus(false)
    }
  }

  const handleFollowToggle = async () => {
    try {
      setLoading(true)
      if (isFollowing) {
        await followApi.unfollowUser(userId)
        setIsFollowing(false)
      } else {
        await followApi.followUser(userId)
        setIsFollowing(true)
      }
    } catch (error) {
      console.error('Failed to toggle follow:', error)
      alert(`Failed to ${isFollowing ? 'unfollow' : 'follow'} user`)
    } finally {
      setLoading(false)
    }
  }

  const sizeClasses = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg'
  }

  const variantClasses = {
    default: isFollowing
      ? 'bg-muted text-muted-foreground hover:bg-muted/80'
      : 'bg-primary text-primary-foreground hover:bg-primary/90',
    outline: isFollowing
      ? 'border border-muted-foreground text-muted-foreground hover:bg-muted'
      : 'border border-primary text-primary hover:bg-primary hover:text-primary-foreground'
  }

  if (checkingStatus) {
    return (
      <button
        disabled
        className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-lg transition-colors flex items-center gap-2`}
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading...</span>
      </button>
    )
  }

  return (
    <button
      onClick={handleFollowToggle}
      disabled={loading}
      className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50`}
      title={isFollowing ? `Unfollow ${username}` : `Follow ${username}`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isFollowing ? (
        <UserMinus className="w-4 h-4" />
      ) : (
        <UserPlus className="w-4 h-4" />
      )}
      <span>
        {loading ? 'Loading...' : isFollowing ? 'Following' : 'Follow'}
      </span>
    </button>
  )
}
