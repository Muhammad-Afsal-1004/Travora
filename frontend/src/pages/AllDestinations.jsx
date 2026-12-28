import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'
import destinations from './destinationsData'
import DestinationSaveButton from './DestinationSaveButton'
import DestinationRating from './DestinationRating'
import API from '../services/api'

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const imageSource = (image) => /^https?:\/\//i.test(image || '')
  ? image
  : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`

function AllDestinations() {
  const [databasePlaces, setDatabasePlaces] = useState([])

  useEffect(() => {
    API.get('/destinations')
      .then((response) => {
        const builtInSlugs = new Set(destinations.map((place) => place.slug))
        const additionalPlaces = (response.data.destinations || []).map((place) => ({
          slug: slugify(place.name),
          name: place.name,
          country: place.location || place.country,
          image: place.image,
          path: `/destinations/${slugify(place.name)}`,
        })).filter((place) => place.slug && !builtInSlugs.has(place.slug))
        setDatabasePlaces(additionalPlaces)
      })
      .catch(() => setDatabasePlaces([]))
  }, [])

  const allPlaces = [...destinations, ...databasePlaces]

  return (
    <main className="all-destinations-page">
      <div className="container">
        <Link to="/" className="all-destinations-back">← Back to Travora</Link>
        <div className="section-heading all-destinations-heading">
          <div>
            <span className="section-label">EXPLORE KERALA</span>
            <h1>All destinations</h1>
            <p>Choose a place to see its highlights and nearby stays.</p>
          </div>
        </div>

        <div className="row g-4">
          {allPlaces.map((place) => (
            <div className="col-md-6 col-lg-4" key={place.name}>
              <div className="destination-card">
                <Link
                  to={place.path}
                  className="destination-card-hit-area"
                  aria-label={`Explore ${place.name}`}
                />
                <DestinationSaveButton slug={place.slug} name={place.name} className="destination-save-card" />
                <img
                  src={imageSource(place.image)}
                  alt={place.name}
                />
                <DestinationRating slug={place.slug} />
                <div className="destination-info">
                  <div>
                    <h4>{place.name}</h4>
                    <p>{place.country}</p>
                  </div>
                  <span className="destination-arrow">↗</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

export default AllDestinations
