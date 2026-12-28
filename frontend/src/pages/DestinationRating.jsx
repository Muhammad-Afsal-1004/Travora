import { useEffect, useState } from 'react'
import API from '../services/api'

function DestinationRating({ slug }) {
  const [rating, setRating] = useState(null)

  useEffect(() => {
    API.get(`/reviews/destination/${slug}`)
      .then((response) => setRating(response.data))
      .catch(() => setRating({ unavailable: true }))
  }, [slug])

  if (!rating) return <div className="destination-rating">Loading ratings…</div>
  if (rating.unavailable) return <div className="destination-rating">Ratings unavailable</div>
  if (!rating.totalReviews) return <div className="destination-rating">No ratings yet</div>

  return (
    <div className="destination-rating" aria-label={`${rating.averageRating} out of 5 from ${rating.totalReviews} user ratings`}>
      ★ {rating.averageRating} · {rating.totalReviews} {rating.totalReviews === 1 ? 'rating' : 'ratings'}
    </div>
  )
}

export default DestinationRating
