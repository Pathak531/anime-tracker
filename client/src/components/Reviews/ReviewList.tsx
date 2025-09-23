import { useState, useEffect, useCallback } from 'react'
import api from '../../lib/api'
import ReviewCard from './ReviewCard'
import { TMDBShowDetails } from '../../utils/tmdbApi'
import { Loader2 } from 'lucide-react'

interface Review {
  _id: string
  showId: string
  userId: {
    _id: string
    username: string
  }
  rating: number
  comment: string
  createdAt: string
  updatedAt: string
}

interface ReviewsApiResponse {
  success: boolean;
  data: Review[];
}

interface ReviewListProps {
  showId: string
  showData: TMDBShowDetails | null
}

export default function ReviewList({ showId, showData }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      const response = await api.get<ReviewsApiResponse>(`/reviews/show/${showId}`)
      setReviews(response.data.data || [])
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }, [showId])

  useEffect(() => {
    if (showId) {
      fetchReviews()
    }
  }, [showId, fetchReviews])

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  if (error) {
    return <div className="text-red-600 text-center py-8">{error}</div>
  }

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Reviews & Comments</h2>
      <div className="max-h-[500px] overflow-y-auto space-y-6 pr-4 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <ReviewCard key={review._id} review={review} showId={showId} showData={showData} onReviewChange={fetchReviews} />
          ))
        ) : (
          <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to write one!</p>
        )}
      </div>
      {/* "Write a review" section moved to the bottom */}
      <div className="mt-8 pt-8 border-t border-gray-300 dark:border-gray-700">
        <ReviewCard showId={showId} showData={showData} onReviewChange={fetchReviews} />
      </div>
    </div>
  )
}