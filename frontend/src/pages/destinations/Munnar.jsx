import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../../services/api'
import '../DestinationDetails.css'
import DestinationSaveButton from '../DestinationSaveButton'
import DestinationReviews from '../DestinationReviews'

const experiences = [
  {
    title: 'Tea garden walks',
    description: 'Explore Munnar’s rolling tea-covered hills.',
    image: 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Eravikulam National Park',
    description: 'Discover high grasslands and mountain views.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Waterfall viewpoints',
    description: 'Take in the scenery around Munnar’s waterfalls.',
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=85',
  },
]

function Munnar() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    API.get('/hotels')
      .then((response) => {
        const allHotels = response.data.hotels || []
        const munnarHotels = allHotels.filter((hotel) => {
          const location =
            `${hotel.city || ''} ${hotel.country || ''}`.toLowerCase()

          return location.includes('munnar') || location.includes('kerala')
        })

        setHotels(munnarHotels)
      })
      .catch(() => setError('Could not load hotels right now.'))
      .finally(() => setLoading(false))
  }, [])

  const rupees = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)

  return (
    <main className="destination-page">
      <section
        className="destination-hero"
        style={{
  backgroundImage:
    'url("https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=90")',
}}
      >
        <div className="destination-hero-shade" />

        <div className="destination-hero-content">
          <Link to="/" className="destination-back">
            ← Back to Travora
          </Link>

          <span>KERALA, INDIA</span>
          <h1>Munnar</h1>
          <DestinationSaveButton slug="munnar" name="Munnar" className="destination-save-hero" />

          <p>
            Explore Kerala’s hill country, with its sweeping tea estates,
            forested slopes, waterfalls, and winding mountain roads.
          </p>

          <a href="#munnar-stays" className="destination-cta">
            Explore stays
          </a>
        </div>
      </section>

      <section className="destination-intro">
        <div className="munnar-about-layout">
          
          <div className="munnar-about-copy">
            <span className="destination-kicker">A LITTLE MORE ABOUT MUNNAR</span>
            <h2>Discover Munnar</h2>

            <p>
              Set in the Western Ghats of Kerala, Munnar is known for its green
              mountains, tea-covered slopes, cool weather, and winding roads
              through the hills. The landscape changes as you travel, from
              neat rows of tea plants and forested valleys to waterfalls, open
              viewpoints, and quiet villages. Visitors can tour tea estates,
              enjoy scenic drives, explore nature areas, and experience the
              local food and culture. Whether you’re planning a peaceful break
              or days filled with exploring, Munnar offers a refreshing
              mountain escape and plenty of beautiful places to discover.
            </p>
          </div>
        </div>

     <div className="destination-facts">
  <div>
    <span>Best time to visit</span>
    <strong>November–February for pleasant hill weather</strong>
  </div>
  <div>
    <span>Monsoon season</span>
    <strong>June–August brings lush scenery and heavy rain</strong>
  </div>
  <div>
    <span>Suggested stay</span>
    <strong>2–3 days</strong>
  </div>
</div>
      </section>

      <section className="experience-section">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">THINGS TO EXPLORE</span>
            <h2>Munnar experiences</h2>
          </div>
        </div>

        <div className="experience-grid">
          {experiences.map((experience) => (
            <article className="experience-card" key={experience.title}>
              <img src={experience.image} alt={experience.title} />
              <div>
                <h3>{experience.title}</h3>
                <p>{experience.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="destination-hotels" id="munnar-stays">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">STAY NEARBY</span>
            <h2>Places to stay in Munnar</h2>
            <p>Explore available stays and send a booking request.</p>
          </div>
        </div>

        {loading && (
          <p className="destination-notice">Loading stays…</p>
        )}

        {error && (
          <p className="destination-notice">{error}</p>
        )}

        {!loading && !error && hotels.length === 0 && (
          <div className="destination-notice">
            No Munnar hotels are listed yet. Add hotel records with the city set
            to “Munnar” or “Kerala” to show them here.
          </div>
        )}

        <div className="stay-grid">
          {hotels.map((hotel) => {
            const lowestPrice = hotel.roomTypes?.length
              ? Math.min(
                  ...hotel.roomTypes.map((room) => room.pricePerNight),
                )
              : null

            return (
              <article className="stay-card" key={hotel._id}>
                {hotel.images?.[0] ? (
                  <img src={hotel.images[0]} alt={hotel.name} />
                ) : (
                  <div className="stay-image-placeholder">
                    Travora stay
                  </div>
                )}

                <div className="stay-card-content">
                  <span className="stay-location">
                    {[hotel.city, hotel.country].filter(Boolean).join(', ')}
                  </span>

                  <h3>{hotel.name}</h3>
                  <p>{hotel.description}</p>

                  <div className="stay-card-bottom">
                    <div className="stay-price">
                      {lowestPrice === null ? (
                        'Price unavailable'
                      ) : (
                        <>
                          <strong>{rupees(lowestPrice)}</strong>
                          <span> / night</span>
                        </>
                      )}
                    </div>

                    <Link
                      className="stay-book-button"
                      to={`/hotels/${hotel._id}`}
                    >
                      View &amp; request
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <DestinationReviews slug="munnar" name="Munnar" />
    </main>
  )
}

export default Munnar
