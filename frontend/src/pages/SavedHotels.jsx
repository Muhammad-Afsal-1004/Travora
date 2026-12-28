import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './SavedHotels.css'

function SavedHotels() {
  const navigate = useNavigate()
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }

    API.get('/users/saved-hotels')
      .then((response) => setHotels(response.data.hotels || []))
      .catch((error) => {
        setMessage(error.response?.data?.message || 'Could not load saved hotels.')
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const unsaveHotel = async (hotelId) => {
    try {
      await API.delete(`/users/saved-hotels/${hotelId}`)
      setHotels((current) => current.filter((hotel) => hotel._id !== hotelId))
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not remove this hotel.')
    }
  }

  if (loading) {
    return <main className="saved-page"><p>Loading your saved hotels…</p></main>
  }

  return (
    <main className="saved-page">
      <div className="saved-container">
        <header className="saved-heading">
          <span>YOUR TRAVORA ACCOUNT</span>
          <h1>Saved Hotels</h1>
          <p>Stays you’ve saved for your next trip.</p>
        </header>

        {message && <div className="saved-message">{message}</div>}

        {hotels.length === 0 ? (
          <section className="saved-empty">
            <div className="saved-empty-icon">♡</div>
            <h2>No saved hotels yet</h2>
            <p>Save a hotel you like and it will be waiting for you here.</p>
            <Link to="/" className="saved-browse-button">Browse hotels</Link>
          </section>
        ) : (
          <div className="saved-grid">
            {hotels.map((hotel) => (
              <article className="saved-hotel-card" key={hotel._id}>
                {hotel.images?.[0] ? (
                  <img src={hotel.images[0]} alt={hotel.name} />
                ) : (
                  <div className="saved-hotel-image-placeholder">Travora stay</div>
                )}
                <div className="saved-hotel-content">
                  <span className="saved-hotel-location">
                    {[hotel.city, hotel.country].filter(Boolean).join(', ')}
                  </span>
                  <h2>{hotel.name}</h2>
                  <p>{hotel.description}</p>
                  <button
                    className="unsave-button"
                    onClick={() => unsaveHotel(hotel._id)}
                  >
                    ♥ Remove from saved
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default SavedHotels