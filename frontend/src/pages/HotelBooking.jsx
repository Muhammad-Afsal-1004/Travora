import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'
import './DestinationDetails.css'

const alleppeyHotelDetails = {
  'Travora Demo Alleppey Backwater Stay': {
    name: 'Alleppey Backwater Houseboat',
    description:
      'Sleep in a timber cabin aboard a Kerala houseboat, with backwater views from the windows.',
    image: 'https://southernpanorama.in/img/bnr6.jpeg',
  },
  'Travora Demo Alleppey Lake View Stay': {
    name: 'Alleppey Palm Deck Houseboat',
    description:
      'Enjoy an upper deck above the water, with views across Alleppey’s palm-lined backwaters.',
    image:
      'https://www.thehouseboatkerala.com/assets/images/bg-image/about-1.png',
  },
  'Alleppey Backwater Retreat': {
    name: 'Alleppey Backwater Houseboat',
    description:
      'Sleep in a timber cabin aboard a Kerala houseboat, with backwater views from the windows.',
    image: 'https://southernpanorama.in/img/bnr6.jpeg',
  },
  'Alleppey Palm Grove Stay': {
    name: 'Alleppey Palm Deck Houseboat',
    description:
      'Enjoy an upper deck above the water, with views across Alleppey’s palm-lined backwaters.',
    image:
      'https://www.thehouseboatkerala.com/assets/images/bg-image/about-1.png',
  },
}

const countNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24))
  return Number.isFinite(nights) && nights > 0 ? nights : 0
}

function HotelBooking() {
  const { hotelId } = useParams()
  const navigate = useNavigate()

  const [hotel, setHotel] = useState(null)
  const [myBookings, setMyBookings] = useState([])
  const [roomType, setRoomType] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [numberOfRooms, setNumberOfRooms] = useState(1)
  const [numberOfGuests, setNumberOfGuests] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    API.get(`/hotels/${hotelId}`)
      .then((response) => {
        const foundHotel = response.data.hotel
        setHotel(foundHotel)

        if (foundHotel.roomTypes?.length) {
          setRoomType(foundHotel.roomTypes[0].name)
        }
      })
      .catch(() => setMessage('Could not load this hotel.'))
      .finally(() => setLoading(false))

    if (localStorage.getItem('token')) {
      API.get('/bookings/my-bookings')
        .then((response) => setMyBookings(response.data.bookings || []))
        .catch(() => {})
    }
  }, [hotelId])

  const selectedRoom = hotel?.roomTypes?.find((room) => room.name === roomType)
  const totalNights = countNights(checkIn, checkOut)
  const estimatedTotal = selectedRoom
    ? selectedRoom.pricePerNight * totalNights * Number(numberOfRooms)
    : 0
  const matchingBooking = myBookings.find((booking) => {
    const bookingHotelId = booking.hotel?._id || booking.hotel
    const bookingCheckIn = booking.checkIn ? new Date(booking.checkIn).toISOString().slice(0, 10) : ''
    const bookingCheckOut = booking.checkOut ? new Date(booking.checkOut).toISOString().slice(0, 10) : ''
    return String(bookingHotelId) === hotelId &&
      ['Pending', 'Confirmed'].includes(booking.bookingStatus) &&
      bookingCheckIn === checkIn && bookingCheckOut === checkOut &&
      booking.roomType === roomType &&
      Number(booking.numberOfRooms) === Number(numberOfRooms) &&
      Number(booking.numberOfGuests) === Number(numberOfGuests)
  })
  const maxRooms = selectedRoom?.totalRooms || 1
  const maxGuests = (selectedRoom?.capacity || 1) * Number(numberOfRooms)

  const money = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)

  const changeRoomType = (event) => {
    setRoomType(event.target.value)
    setNumberOfRooms(1)
    setNumberOfGuests(1)
  }

  const changeRoomCount = (event) => {
    const rooms = Number(event.target.value)
    setNumberOfRooms(rooms)
    setNumberOfGuests((guests) =>
      Math.min(Number(guests) || 1, (selectedRoom?.capacity || 1) * rooms),
    )
  }

  const submitRequest = async (event) => {
    event.preventDefault()
    setMessage('')
    setSuccess(false)

    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }

    try {
      setSubmitting(true)

      const response = await API.post('/bookings', {
        hotelId,
        roomType,
        checkIn,
        checkOut,
        numberOfRooms: Number(numberOfRooms),
        numberOfGuests: Number(numberOfGuests),
      })

      setSuccess(true)
      setMyBookings((current) => [...current, response.data.booking])
      setMessage(
        `Request saved in Travora. Status: ${response.data.booking.bookingStatus}. The hotel has not confirmed this request.`,
      )
    } catch (error) {
      if (error.response?.status === 409 && error.response.data?.booking) {
        setMyBookings((current) => [...current, error.response.data.booking])
      }
      setMessage(
        error.response?.data?.message ||
          'Could not submit the booking request. Please check your dates and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <main className="booking-page">Loading hotel…</main>
  }

  if (!hotel) {
    return (
      <main className="booking-page">
        <div className="booking-panel">
          <p>{message || 'Hotel not found.'}</p>
          <Link to="/">Back to Travora</Link>
        </div>
      </main>
    )
  }

  const city = (hotel.city || '').toLowerCase().trim()
  const destinationByCity = {
    munnar: { name: 'Munnar', path: '/destinations/munnar' },
    alleppey: { name: 'Alleppey', path: '/destinations/alleppey' },
    alappuzha: { name: 'Alleppey', path: '/destinations/alleppey' },
    wayanad: { name: 'Wayanad', path: '/destinations/wayanad' },
    athirappilly: { name: 'Athirappilly', path: '/destinations/athirappilly' },
    kumarakom: { name: 'Kumarakom', path: '/destinations/kumarakom' },
    vagamon: { name: 'Vagamon', path: '/destinations/vagamon' },
    peermade: { name: 'Peermade', path: '/destinations/peermade' },
    dhoni: { name: 'Dhoni Waterfalls', path: '/destinations/dhoni-waterfalls' },
    palaruvi: { name: 'Palaruvi Waterfalls', path: '/destinations/palaruvi' },
  }
  const destination = destinationByCity[city] || {
    name: hotel.city || 'destinations',
    path: '/destinations',
  }

  const displayHotel = alleppeyHotelDetails[hotel.name] || {
    name: hotel.name,
    description: hotel.description,
    image: hotel.images?.[0],
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <main className="booking-page">
      <div className="booking-container">
        <Link to={destination.path} className="booking-back">
          ← Back to {destination.name}
        </Link>

        <section className="booking-panel">
          <span className="destination-kicker">BOOKING REQUEST</span>
          <h1>{displayHotel.name}</h1>
          <p className="booking-location">
            {[hotel.city, hotel.country].filter(Boolean).join(', ')}
          </p>

          {displayHotel.image && (
            <img
              className="booking-hotel-image"
              src={displayHotel.image}
              alt={displayHotel.name}
            />
          )}

          {displayHotel.description && <p>{displayHotel.description}</p>}

          <form className="booking-form" onSubmit={submitRequest}>
            <label htmlFor="room-type">
              Room type — AC details are in the name
            </label>
            <select
              id="room-type"
              value={roomType}
              onChange={changeRoomType}
              required
            >
              {hotel.roomTypes?.map((room) => (
                <option key={room.name} value={room.name}>
                  {room.name} — {money(room.pricePerNight)} / night, up to{' '}
                  {room.capacity} guests per room
                </option>
              ))}
            </select>

            <div className="booking-form-grid">
              <div>
                <label htmlFor="check-in">Check-in</label>
                <input
                  id="check-in"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(event) => {
                    setCheckIn(event.target.value)
                    if (checkOut && event.target.value >= checkOut) {
                      setCheckOut('')
                    }
                  }}
                  required
                />
              </div>

              <div>
                <label htmlFor="check-out">Check-out</label>
                <input
                  id="check-out"
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(event) => setCheckOut(event.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="rooms">
                  Rooms (up to {maxRooms} available)
                </label>
                <select
                  id="rooms"
                  value={numberOfRooms}
                  onChange={changeRoomCount}
                  required
                >
                  {Array.from({ length: maxRooms }, (_, index) => index + 1).map(
                    (count) => (
                      <option key={count} value={count}>
                        {count}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="guests">Guests (maximum {maxGuests})</label>
                <select
                  id="guests"
                  value={numberOfGuests}
                  onChange={(event) =>
                    setNumberOfGuests(Number(event.target.value))
                  }
                  required
                >
                  {Array.from({ length: maxGuests }, (_, index) => index + 1).map(
                    (count) => (
                      <option key={count} value={count}>
                        {count}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            {selectedRoom && (
              <p className="booking-rate">
                From <strong>{money(selectedRoom.pricePerNight)}</strong> per
                room, per night
              </p>
            )}

            {totalNights > 0 && selectedRoom ? (
              <div className="booking-total">
                <span>Estimated total · {totalNights} night{totalNights === 1 ? '' : 's'} × {numberOfRooms} room{Number(numberOfRooms) === 1 ? '' : 's'}</span>
                <strong>{money(estimatedTotal)}</strong>
              </div>
            ) : (
              <p className="booking-total-hint">Choose check-in and check-out dates to see the estimated total.</p>
            )}

            {message && (
              <div
                className={
                  success ? 'booking-message success' : 'booking-message'
                }
              >
                {message}
              </div>
            )}

            <button
              className="stay-book-button booking-submit"
              disabled={submitting || Boolean(matchingBooking)}
            >
              {submitting
                ? 'Saving request…'
                : matchingBooking?.bookingStatus === 'Confirmed'
                  ? 'Booking confirmed'
                  : matchingBooking?.bookingStatus === 'Pending'
                    ? 'Request pending'
                    : 'Send booking request'}
            </button>
          </form>

        </section>
      </div>
    </main>
  )
}

export default HotelBooking
