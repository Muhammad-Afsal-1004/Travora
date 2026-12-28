import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../../services/api'
import '../DestinationDetails.css'
import DestinationSaveButton from '../DestinationSaveButton'
import DestinationReviews from '../DestinationReviews'

const experiences = [
  {
    title: 'Alappuzha Beach',
    description: 'Enjoy the coastline and views of the historic pier.',
    image:
      'https://images.unsplash.com/photo-1654514528442-0c0f7cb15ca5?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Backwater houseboat cruise',
    description: 'See canals, palms, and village life from the water.',
    image:
      'https://images.unsplash.com/photo-1694783079572-eaeff4bee78b?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Pathiramanal Island',
    description: 'Take a boat trip to this green island in Vembanad Lake.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Pathiramanal%20Island.jpg',
  },
]

// These are display details for the two Alleppey sample listings.
// The booking button still uses each hotel's MongoDB ID.
const alleppeyHotelDetails = {
  'Travora Demo Alleppey Backwater Stay': {
    name: 'Alleppey Backwater Houseboat',
    description:
      'Stay in a cozy wooden houseboat cabin with a bedroom window looking out over Alleppey’s calm backwaters.',
    image: 'https://southernpanorama.in/img/bnr6.jpeg',
  },
  'Travora Demo Alleppey Lake View Stay': {
    name: 'Alleppey Palm Deck Houseboat',
    description:
      'Relax aboard a traditional houseboat with an open upper deck for views of the water and palm-lined shore.',
    image:
      'https://www.thehouseboatkerala.com/assets/images/bg-image/about-1.png',
  },
  'Alleppey Backwater Retreat': {
    name: 'Alleppey Backwater Houseboat',
    description:
      'Stay in a cozy wooden houseboat cabin with a bedroom window looking out over Alleppey’s calm backwaters.',
    image: 'https://southernpanorama.in/img/bnr6.jpeg',
  },
  'Alleppey Palm Grove Stay': {
    name: 'Alleppey Palm Deck Houseboat',
    description:
      'Relax aboard a traditional houseboat with an open upper deck for views of the water and palm-lined shore.',
    image:
      'https://www.thehouseboatkerala.com/assets/images/bg-image/about-1.png',
  },
}
function Alleppey() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    API.get('/hotels')
      .then((response) => {
        const alleppeyHotels = (response.data.hotels || []).filter((hotel) => {
          const location =
            `${hotel.city || ''} ${hotel.country || ''}`.toLowerCase()

          return (
            location.includes('alleppey') ||
            location.includes('alappuzha')
          )
        })

        setHotels(alleppeyHotels)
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
            'url("https://images.unsplash.com/photo-1694783079572-eaeff4bee78b?auto=format&fit=crop&w=2000&q=90")',
        }}
      >
        <div className="destination-hero-shade" />

        <div className="destination-hero-content">
          <Link to="/" className="destination-back">
            ← Back to Travora
          </Link>
          <span>KERALA, INDIA</span>
          <h1>Alleppey</h1>
          <DestinationSaveButton slug="alleppey" name="Alleppey" className="destination-save-hero" />
          <p>
            Discover Kerala’s backwaters, houseboat journeys, palm-lined canals,
            beaches, and lakeside villages.
          </p>
          <a href="#alleppey-stays" className="destination-cta">
            Explore stays
          </a>
        </div>
      </section>

      <section className="destination-intro">
        <div className="munnar-about-layout">
          <div className="munnar-about-copy">
            <span className="destination-kicker">
              A LITTLE MORE ABOUT ALLEPPEY
            </span>
            <h2>Explore Kerala’s backwater coast</h2>
            <p>
              Alleppey, also known as Alappuzha, is a coastal destination in
              Kerala shaped by canals, lakes, beaches, and a close connection
              to the water. A houseboat cruise offers views of palm-lined
              waterways, paddy fields, and everyday village life. On land,
              visitors can spend time at Alappuzha Beach, explore local markets,
              and try Kerala dishes. A trip to Pathiramanal Island adds a boat
              journey and a chance to enjoy the greenery around Vembanad Lake.
              Alleppey brings together waterside experiences, local culture,
              and scenic places to explore.
            </p>
          </div>
        </div>

        <div className="destination-facts">
          <div>
            <span>Known for</span>
            <strong>Backwaters and houseboats</strong>
          </div>
          <div>
            <span>Suggested stay</span>
            <strong>2–3 days</strong>
          </div>
          <div>
            <span>Region</span>
            <strong>Alappuzha, Kerala</strong>
          </div>
        </div>
      </section>

      <section className="experience-section">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">THINGS TO EXPLORE</span>
            <h2>Alleppey experiences</h2>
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

      <section className="destination-hotels" id="alleppey-stays">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">STAY NEARBY</span>
            <h2>Places to stay in Alleppey</h2>
            <p>Choose a stay and send a booking request.</p>
          </div>
        </div>

        {loading && <p className="destination-notice">Loading stays…</p>}
        {error && <p className="destination-notice">{error}</p>}

        {!loading && !error && hotels.length === 0 && (
          <div className="destination-notice">
            No Alleppey hotels are listed yet. Add hotel records with the city
            set to “Alleppey” or “Alappuzha” to show them here.
          </div>
        )}

        <div className="stay-grid">
          {hotels.map((hotel) => {
            const lowestPrice = hotel.roomTypes?.length
              ? Math.min(...hotel.roomTypes.map((room) => room.pricePerNight))
              : null

            const displayHotel = alleppeyHotelDetails[hotel.name] || {
              name: hotel.name,
              description: hotel.description,
              image: hotel.images?.[0],
            }

            return (
              <article className="stay-card" key={hotel._id}>
                {displayHotel.image ? (
                  <img src={displayHotel.image} alt={displayHotel.name} />
                ) : (
                  <div className="stay-image-placeholder">
                    {displayHotel.name}
                  </div>
                )}

                <div className="stay-card-content">
                  <span className="stay-location">
                    {[hotel.city, hotel.country].filter(Boolean).join(', ')}
                  </span>

                  <h3>{displayHotel.name}</h3>
                  <p>{displayHotel.description}</p>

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
      <DestinationReviews slug="alleppey" name="Alleppey" />
    </main>
  )
}

export default Alleppey
