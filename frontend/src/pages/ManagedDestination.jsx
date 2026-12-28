import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import API from '../services/api'
import DestinationSaveButton from './DestinationSaveButton'
import DestinationReviews from './DestinationReviews'
import destinations from './destinationsData'
import './DestinationDetails.css'

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const imageSource = (image) => /^https?:\/\//i.test(image || '') ? image : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1600&q=85`
const rupees = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

function ManagedDestination() {
  const { slug } = useParams()
  const [destination, setDestination] = useState(null)
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([API.get('/destinations'), API.get('/hotels')])
      .then(([destinationResponse, hotelResponse]) => {
        const match = (destinationResponse.data.destinations || []).find((place) => slugify(place.name) === slug)
          || destinations.find((place) => place.slug === slug)
        if (!match) {
          setError('This destination could not be found.')
          return
        }
        setDestination(match)
        const matchWords = [match.name, match.location, match.country].filter(Boolean).map((value) => value.toLowerCase())
        const nearbyHotels = (hotelResponse.data.hotels || []).filter((hotel) => {
          const hotelLocation = `${hotel.city || ''} ${hotel.country || ''}`.toLowerCase()
          return matchWords.some((word) => hotelLocation.includes(word) || word.includes((hotel.city || '').toLowerCase()))
        })
        setHotels(nearbyHotels)
      })
      .catch(() => setError('Could not load this destination right now.'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <main className="destination-page"><p className="destination-notice">Loading destination…</p></main>
  if (error || !destination) return <main className="destination-page"><p className="destination-notice">{error || 'Destination not found.'}</p><Link to="/destinations">Browse destinations</Link></main>

  return (
    <main className="destination-page">
      <section className="destination-hero" style={{ backgroundImage: `url("${imageSource(destination.image)}")` }}>
        <div className="destination-hero-shade" />
        <div className="destination-hero-content">
          <Link to="/destinations" className="destination-back">← Back to destinations</Link>
          <span>{destination.location || destination.country}</span>
          <h1>{destination.name}</h1>
          <DestinationSaveButton slug={slug} name={destination.name} className="destination-save-hero" />
          <p>{destination.description}</p>
          {destination.bestMonths && <p className="destination-season"><strong>Best time to visit:</strong> {destination.bestMonths}</p>}
          <a href="#managed-destination-stays" className="destination-cta">Explore stays</a>
        </div>
      </section>
      {destination.about && (
        <section className="destination-intro">
          <span className="destination-kicker">A LITTLE MORE ABOUT {destination.name.toUpperCase()}</span>
          <h2>Discover {destination.name}</h2>
          <p>{destination.about}</p>
          <div className="destination-facts">
            <div><span>Known for</span><strong>{destination.knownFor}</strong></div>
            <div><span>Suggested stay</span><strong>{destination.suggestedStay}</strong></div>
            <div><span>Region</span><strong>{destination.region}</strong></div>
          </div>
        </section>
      )}
      {destination.experiences?.length > 0 && (
        <section className="experience-section">
          <div className="destination-section-heading">
            <div><span className="destination-kicker">THINGS TO EXPLORE</span><h2>{destination.name} experiences</h2></div>
          </div>
          <div className="experience-grid">
            {destination.experiences.map((experience) => (
              <article className="experience-card" key={experience.title}>
                <img src={experience.image} alt={experience.title} />
                <div><h3>{experience.title}</h3><p>{experience.description}</p></div>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="destination-hotels" id="managed-destination-stays">
        <div className="destination-section-heading">
          <span className="destination-kicker">STAY NEARBY</span>
          <h2>Places to stay in {destination.name}</h2>
          <p>Check room details and send a booking request.</p>
        </div>
        {hotels.length === 0 ? <div className="destination-notice">No stays are listed here yet.</div> : (
          <div className="stay-grid">{hotels.map((hotel) => {
            const lowestPrice = hotel.roomTypes?.length ? Math.min(...hotel.roomTypes.map((room) => room.pricePerNight)) : null
            return <article className="stay-card" key={hotel._id}>
              {hotel.images?.[0] ? <img src={hotel.images[0]} alt={hotel.name} /> : <div className="stay-image-placeholder">{hotel.name}</div>}
              <div className="stay-card-content"><span className="stay-location">{hotel.city}, {hotel.country}</span><h3>{hotel.name}</h3><p>{hotel.description}</p>
                <div className="stay-card-bottom"><div className="stay-price">{lowestPrice === null ? 'Price unavailable' : <><strong>{rupees(lowestPrice)}</strong><span> / night</span></>}</div><Link className="stay-book-button" to={`/hotels/${hotel._id}`}>View &amp; request</Link></div>
              </div>
            </article>
          })}</div>
        )}
      </section>
      <DestinationReviews slug={slug} name={destination.name} />
    </main>
  )
}

export default ManagedDestination
