import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import api from '../../lib/api'
import { Star, Loader2, User } from 'lucide-react'

interface Rating {
  _id: string
  itemId: string
  userId: string
  rating: number
  comment?: string
  createdAt: string
  updatedAt: string
}

interface RatingCardProps {
  itemId: string
  initialRating?: number
  onRatingChange?: (rating: number) => void
}

export default function RatingCard({ itemId, initialRating = 0, onRatingChange }: RatingCardProps) {
  const { user } = useAuth()
  const [rating, setRating] = useState(initialRating)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleRate = async (newRating: number) => {
    if (!user || isSubmitting) return

    try {
      setIsSubmitting(true)
      setError('')

      await api.post(`/ratings`, { itemId, rating: newRating })
      setRating(newRating)

      if (onRatingChange) {
        onRatingChange(newRating)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit rating')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            disabled={isSubmitting}
            className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-500`}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star />
          </button>
        ))}
      </div>
      {isSubmitting && <Loader2 className="w-5 h-5 animate-spin mt-2" />}
      {error && <p className="text-red-600 mt-2">{error}</p>}
    </div>
  )
}
