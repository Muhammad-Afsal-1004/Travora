import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../../services/api'
import '../DestinationDetails.css'
import DestinationSaveButton from '../DestinationSaveButton'
import DestinationReviews from '../DestinationReviews'

const experiences = [
  {
    title: 'Chembra Peak',
    description:
      'Explore Wayanad’s green highlands and the heart-shaped lake along the Chembra Peak trail.',
    image:
      'https://thebuzzpedia.com/wp-content/uploads/2024/08/best-places-to-visit-in-wayanad-chembra-peak-2048x1365.jpg',
  },
  {
    title: 'Edakkal Caves',
    description:
      'Walk among ancient rock carvings and natural formations in these hillside caves.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Edakkal_Caves_-_Interior.jpg',
  },
  {
    title: 'Banasura Sagar Dam',
    description:
      'Take in the reservoir, green hills, and island views at this scenic Wayanad landmark.',
    image:
      'https://img.mathrubhumi.com/view/acePublic/alias/contentid/1i4ihczo1k1og3fddte/3/banasura-sagar-dam.jpeg?f=16%3A9&q=0.75&w=1200',
  },
]

function Wayanad() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    API.get('/hotels')
      .then((response) => {
        const wayanadHotels = (response.data.hotels || []).filter((hotel) =>
          (hotel.city || '').toLowerCase().includes('wayanad'),
        )
        setHotels(wayanadHotels)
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
            'url("https://media.assettype.com/thenewsminute%2Fimport%2Fsites%2Fdefault%2Ffiles%2FEdakkal_2.jpg?auto=format%2Ccompress&w=1600")',
        }}
      >
        <div className="destination-hero-shade" />

        <div className="destination-hero-content">
          <Link to="/" className="destination-back">
            ← Back to Travora
          </Link>
          <span>KERALA, INDIA</span>
          <h1>Wayanad</h1>
          <DestinationSaveButton slug="wayanad" name="Wayanad" className="destination-save-hero" />
          <p>
            Discover misty highlands, forest trails, ancient caves, and
            wide-open reservoir views in Kerala’s Western Ghats.
          </p>
          <a href="#wayanad-stays" className="destination-cta">
            Explore stays
          </a>
        </div>
      </section>

      <section className="destination-intro">
        <div className="munnar-about-layout">
          <div className="munnar-about-copy">
            <span className="destination-kicker">
              A LITTLE MORE ABOUT WAYANAD
            </span>
            <h2>Discover the highlands of Kerala</h2>
            <p>
              Wayanad is a hill district in northern Kerala known for its
              forested slopes, plantations, wildlife, and cool highland
              scenery. Visitors can hike in the Chembra Peak area, explore the
              ancient carvings at Edakkal Caves, and enjoy the views around
              Banasura Sagar Dam. The region also offers waterfalls, nature
              trails, and opportunities to experience local food and culture.
              Its mix of outdoor activities and scenic drives makes Wayanad a
              rewarding destination for travelers who want to explore Kerala’s
              greener, quieter side.
            </p>
          </div>
        </div>

        <div className="destination-facts">
          <div>
            <span>Known for</span>
            <strong>Forests, hills, and wildlife</strong>
          </div>
          <div>
            <span>Suggested stay</span>
            <strong>2–3 days</strong>
          </div>
          <div>
            <span>Region</span>
            <strong>Wayanad, Kerala</strong>
          </div>
        </div>
      </section>

      <section className="experience-section">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">THINGS TO EXPLORE</span>
            <h2>Wayanad experiences</h2>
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

      <section className="destination-hotels" id="wayanad-stays">
        <div className="destination-section-heading">
          <div>
            <span className="destination-kicker">STAY NEARBY</span>
            <h2>Places to stay in Wayanad</h2>
            <p>Choose a stay and send a booking request.</p>
          </div>
        </div>

        {loading && <p className="destination-notice">Loading stays…</p>}
        {error && <p className="destination-notice">{error}</p>}

        {!loading && !error && hotels.length === 0 && (
          <div className="destination-notice">
            No Wayanad stays are listed yet.
          </div>
        )}

        <div className="stay-grid">
          {hotels.map((hotel) => {
            const lowestPrice = hotel.roomTypes?.length
              ? Math.min(...hotel.roomTypes.map((room) => room.pricePerNight))
              : null

            return (
              <article className="stay-card" key={hotel._id}>
                {hotel.images?.[0] ? (
                  <img src={hotel.images[0]} alt={hotel.name} />
                ) : (
                  <div className="stay-image-placeholder">{hotel.name}</div>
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
      <DestinationReviews slug="wayanad" name="Wayanad" />
    </main>
  )
}

export default Wayanad
