import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { TMDBShowDetails } from '../../utils/tmdbApi'
import api from '../../utils/api'
import { Star, Loader2, Edit2, Trash2 } from 'lucide-react'

interface Review {
  _id: string
  showId: string | { title: string }
  userId: {
    _id: string
    username: string
  }
  rating: number
  comment: string
  createdAt: string
  updatedAt: string
}

interface ReviewCardProps {
  review?: Review
  showId: string
  showData: TMDBShowDetails | null
  onReviewChange?: () => void
}

export default function ReviewCard({ review, showId, showData, onReviewChange }: ReviewCardProps) {
  const { user } = useAuth()
  const [rating, setRating] = useState(review?.rating || 0)
  const [comment, setComment] = useState(review?.comment || '')
  const [isSubmitting, setIsSubmitting] = useState(false) 
  const [isEditing, setIsEditing] = useState(false)

  // Enable editing mode when edit button is clicked
  const enableEditing = () => {
    setIsEditing(true)
  }
  const [error, setError] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const isOwnReview = review && user && review.userId._id === user.id

  const handleSubmit = async () => {
    if (!user || isSubmitting || !comment.trim()) return

    try {
      setIsSubmitting(true)
      setError('')

      if (review) {
        // Update existing review
        await api.put(`/reviews/${review._id}`, { rating, comment })
      } else {
        // Create new review
        if (!showData) {
          setError('Cannot submit review without show data.');
          return;
        }
        await api.post('/reviews', {
          showId,
          rating,
          comment,
          showData: { tmdbId: showData.id, mediaType: showData.media_type || (showData.title ? 'movie' : 'tv') }
        })
      }

      if (review) {
        // It's an existing review, just exit editing mode
        setIsEditing(false)
      } else {
        // It's a new review, clear the form and trigger a refetch in the parent
        setComment('');
        setRating(0);
        onReviewChange?.();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit review')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!review || !isOwnReview) return

    if (!confirm('Are you sure you want to delete this review?')) return

    try {
      await api.delete(`/reviews/${review._id}`)
      if (onReviewChange) {
        onReviewChange()
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete review')
    }
  }

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [isEditing, comment])

  if (!user) {
    return (
      <div className="card p-4 text-center">
        <p className="text-muted-foreground">
          <Link to="/login" className="text-primary hover:underline">
            Log in
          </Link>{' '}
          to leave a review.
        </p>
      </div>
    )
  }
  
  if (review && !isEditing) { 
    const shouldTruncate = review.comment.length > 150
    const displayComment = isExpanded || !shouldTruncate
      ? review.comment 
      : review.comment.substring(0, 150) + '...'
  
    return (
      <div className="flex gap-6 border-b border-gray-300 pb-6 mb-6 last:border-b-0 last:pb-0 last:mb-0">
        <div className="flex-shrink-0">
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(review.userId?.username || '?')}&background=random&size=32`}
            alt={review.userId?.username || 'Anonymous'}
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="font-semibold text-lg">{review.userId?.username || 'Anonymous'}</h4>
              <p className="text-sm text-gray-600">reviewed {showData?.name || showData?.title || (typeof review.showId === 'object' ? review.showId.title : '') || 'Unlisted Title'}</p>
              <div className="flex items-center gap-2 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="text-sm text-gray-500 ml-3">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            {isOwnReview && (
              <div className="flex gap-3">
            <button
              onClick={enableEditing}
              className="text-gray-500 hover:text-gray-900 p-1"
              title="Edit review"
            >
              <Edit2 className="w-5 h-5" />
            </button>
                <button
                  onClick={handleDelete}
                  className="text-gray-500 hover:text-red-600 p-1"
                  title="Delete review"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
  
          <p className="text-white text-sm leading-relaxed font-semibold">{displayComment}</p>
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-blue-600 hover:underline mt-1"
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      </div>
    )
  }
  
  if (review && isEditing === false) return null; // This card is only for creating a new review if no review prop is passed
  
  return (
    <div>
      <h3 className="text-lg font-normal mb-4">
        {review ? 'Edit your review' : 'Write a review'} 
      </h3>
  
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-normal mb-2">Rating</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className={`text-3xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-500`}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <Star />
              </button>
            ))}
            <button
              onClick={() => setRating(0)}
              className="text-sm text-gray-500 hover:text-red-600 ml-4"
            >
              Remove Rating
            </button>
          </div>
        </div>
  
        <div>
          <textarea
            ref={textareaRef}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your review here..."
            className="input w-full min-h-[80px] resize-none rounded-md border border-gray-300 p-2 overflow-y-auto"
            rows={3}
            maxLength={2000}
          />
          <p className="text-xs text-gray-500 mt-1">
            {comment.length} / 2000 characters
          </p>
        </div>
  
        {error && <p className="text-red-600 text-sm">{error}</p>}
  
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !comment.trim() || rating === 0}
            className="btn-primary flex items-center gap-2 px-4 py-2 rounded-md"
          >
            {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
            {review ? 'Update Review' : 'Submit Review'}
          </button>
  
          {review && (
            <button
              onClick={() => setIsEditing(false)}
              className="btn-outline px-4 py-2 rounded-md"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
