import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import destinations from './destinationsData'
import '../App.css'
import './SavedHotels.css'

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const imageSource = (image) => /^https?:\/\//i.test(image || '') ? image : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1000&q=85`

function SavedPlaces() {
  const navigate = useNavigate()
  const [slugs, setSlugs] = useState([])
  const [availableDestinations, setAvailableDestinations] = useState(destinations)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }
    Promise.all([API.get('/users/saved-places'), API.get('/destinations')])
      .then(([savedResponse, destinationResponse]) => {
        setSlugs(savedResponse.data.places || [])
        const staticSlugs = new Set(destinations.map((place) => place.slug))
        const additionalPlaces = (destinationResponse.data.destinations || []).map((place) => ({
          slug: slugify(place.name),
          name: place.name,
          country: place.location || place.country,
          image: place.image,
          description: place.description,
          path: `/destinations/${slugify(place.name)}`,
        })).filter((place) => place.slug && !staticSlugs.has(place.slug))
        setAvailableDestinations([...destinations, ...additionalPlaces])
      })
      .catch((error) => setMessage(error.response?.data?.message || 'Could not load your saved places.'))
      .finally(() => setLoading(false))
  }, [navigate])

  const removePlace = async (slug) => {
    try {
      await API.delete(`/users/saved-places/${slug}`)
      setSlugs((current) => current.filter((savedSlug) => savedSlug !== slug))
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not remove this place.')
    }
  }

  const savedPlaces = availableDestinations.filter((place) => slugs.includes(place.slug))

  if (loading) return <main className="saved-page"><div className="saved-container"><Link className="saved-back" to="/">← Back to Travora</Link><p>Loading your saved places…</p></div></main>

  return (
    <main className="saved-page">
      <div className="saved-container">
        <Link className="saved-back" to="/">← Back to Travora</Link>
        <header className="saved-heading">
          <span>YOUR TRAVORA ACCOUNT</span>
          <h1>Saved Places</h1>
          <p>Destinations you’d like to explore.</p>
        </header>

        {message && <div className="saved-message">{message}</div>}
        {savedPlaces.length === 0 ? (
          <section className="saved-empty">
            <div className="saved-empty-icon">♡</div>
            <h2>No saved places yet</h2>
            <p>Save Munnar, Alleppey, or Wayanad and it will appear here.</p>
            <Link to="/destinations" className="saved-browse-button">Explore destinations</Link>
          </section>
        ) : (
          <div className="saved-grid">
            {savedPlaces.map((place) => (
              <article className="saved-hotel-card" key={place.slug}>
                <img
                  src={imageSource(place.image)}
                  alt={place.name}
                />
                <div className="saved-hotel-content">
                  <span className="saved-hotel-location">{place.country}</span>
                  <h2>{place.name}</h2>
                  <p>{place.description}</p>
                  <div className="saved-place-actions">
                    <Link to={place.path} className="saved-browse-button">Explore place</Link>
                    <button className="unsave-button" onClick={() => removePlace(place.slug)}>
                      Remove saved place
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default SavedPlaces
