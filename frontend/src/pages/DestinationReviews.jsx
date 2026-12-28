import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'

function DestinationReviews({ slug, name }) {
  const navigate = useNavigate()
  const [ratingData, setRatingData] = useState({ averageRating: null, totalReviews: 0, reviews: [] })
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const loadReviews = () => API.get(`/reviews/destination/${slug}`)
    .then((response) => setRatingData(response.data))
    .catch(() => setMessage('Could not load destination reviews right now.'))
    .finally(() => setLoading(false))

  useEffect(() => {
    setLoading(true)
    loadReviews()
  }, [slug])

  const submitReview = async (event) => {
    event.preventDefault()
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }
    setSending(true)
    setMessage('')
    try {
      await API.post(`/reviews/destination/${slug}`, { rating, comment })
      setComment('')
      setMessage('Thanks! Your rating and comment have been added.')
      await loadReviews()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not submit your review.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="destination-reviews" aria-labelledby={`${slug}-reviews-title`}>
      <div className="destination-reviews-heading">
        <span className="destination-kicker">TRAVELER FEEDBACK</span>
        <h2 id={`${slug}-reviews-title`}>Ratings and comments for {name}</h2>
        <p>
          {ratingData.totalReviews
            ? `Community rating: ${ratingData.averageRating} out of 5 from ${ratingData.totalReviews} user ${ratingData.totalReviews === 1 ? 'rating' : 'ratings'}.`
            : 'No user ratings yet. Be the first to share your experience.'}
        </p>
      </div>

      <form className="destination-review-form" onSubmit={submitReview}>
        <label htmlFor={`${slug}-rating`}>Your rating</label>
        <select id={`${slug}-rating`} value={rating} onChange={(event) => setRating(Number(event.target.value))}>
          <option value="5">★★★★★ — Loved it</option>
          <option value="4">★★★★☆ — Very good</option>
          <option value="3">★★★☆☆ — Good</option>
          <option value="2">★★☆☆☆ — Could be better</option>
          <option value="1">★☆☆☆☆ — Not for me</option>
        </select>
        <label htmlFor={`${slug}-comment`}>Your comment</label>
        <textarea
          id={`${slug}-comment`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          minLength={5}
          maxLength={1000}
          placeholder={`Share a helpful comment about ${name}…`}
          required
        />
        <button type="submit" disabled={sending || comment.trim().length < 5}>
          {sending ? 'Submitting…' : 'Submit rating and comment'}
        </button>
        {!localStorage.getItem('token') && <small><Link to="/login">Sign in</Link> to submit a rating.</small>}
        {message && <p className="destination-review-message" role="status">{message}</p>}
      </form>

      <div className="destination-review-list">
        {loading && <p>Loading ratings…</p>}
        {!loading && ratingData.reviews.map((review) => (
          <article className="destination-review-card" key={review._id}>
            <div className="destination-review-card-top">
              <strong>{review.user?.name || 'Travora traveler'}</strong>
              <span aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
            </div>
            <p>{review.comment}</p>
            <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
          </article>
        ))}
      </div>
      <small className="destination-review-note">Ratings are submitted by Travora users and are not verified proof of travel.</small>
    </section>
  )
}

export default DestinationReviews
