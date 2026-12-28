import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './MyBookings.css'

let checkoutScript
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve()
  if (!checkoutScript) {
    checkoutScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => window.Razorpay ? resolve() : reject(new Error('Checkout unavailable.'))
      script.onerror = () => reject(new Error('Could not load Razorpay checkout.'))
      document.body.appendChild(script)
    }).catch((error) => {
      checkoutScript = null
      throw error
    })
  }
  return checkoutScript
}

function MyBookings() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [confirmingCancellation, setConfirmingCancellation] = useState('')
  const [cancellingBooking, setCancellingBooking] = useState('')
  const [payingBooking, setPayingBooking] = useState('')

  const refreshBookings = async () => {
    const response = await API.get('/bookings/my-bookings')
    setBookings(response.data.bookings || [])
  }

  const checkPayment = async (bookingId) => {
    const response = await API.post('/payments/' + bookingId + '/status')
    await refreshBookings()
    setMessage(response.data.message)
  }

  const payForBooking = async (bookingId) => {
    if (payingBooking) return
    setPayingBooking(bookingId)
    setMessage('')
    try {
      await loadRazorpay()
      const { data } = await API.post('/payments/' + bookingId + '/order')
      if (data.paid) {
        await refreshBookings()
        setMessage('Payment verified.')
        setPayingBooking('')
        return
      }
      let completed = false
      const checkout = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: 'Travora',
        description: 'Hotel booking',
        handler: async (payment) => {
          completed = true
          try {
            const response = await API.post('/payments/' + bookingId + '/verify', payment)
            setMessage(response.data.message)
            await refreshBookings()
          } catch (error) {
            setMessage(error.response?.data?.message || 'Payment verification is pending. Check payment status before paying again.')
          } finally {
            setPayingBooking('')
          }
        },
        modal: {
          ondismiss: async () => {
            if (completed) return
            try {
              await checkPayment(bookingId)
            } catch {
              setMessage('Check payment status before trying again.')
            } finally {
              setPayingBooking('')
            }
          },
        },
      })
      checkout.on('payment.failed', () => setMessage('Payment failed. Check the status before retrying.'))
      checkout.open()
    } catch (error) {
      setMessage(error.response?.data?.message || error.message || 'Could not start payment.')
      setPayingBooking('')
    }
  }

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }

    API.get('/bookings/my-bookings')
      .then((response) => setBookings(response.data.bookings || []))
      .catch((error) => {
        setMessage(
          error.response?.data?.message || 'Could not load your bookings.',
        )
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const cancelBooking = async (bookingId) => {
    try {
      setCancellingBooking(bookingId)
      setMessage('')
      await API.patch(`/bookings/${bookingId}/cancel`)
      setBookings((current) =>
        current.map((booking) =>
          booking._id === bookingId
            ? { ...booking, bookingStatus: 'Cancelled' }
            : booking,
        ),
      )
      setConfirmingCancellation('')
      setMessage('Booking cancelled.')
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not cancel this booking.')
    } finally {
      setCancellingBooking('')
    }
  }

  if (loading) {
    return <main className="bookings-page"><div className="bookings-container"><Link className="bookings-back" to="/">← Back to Travora</Link><p>Loading your bookings…</p></div></main>
  }

  return (
    <main className="bookings-page">
      <div className="bookings-container">
        <Link className="bookings-back" to="/">← Back to Travora</Link>
        <header className="bookings-heading">
          <span>YOUR TRAVORA ACCOUNT</span>
          <h1>My Bookings</h1>
          <p>View and manage your hotel stays.</p>
        </header>

        {message && <div className="bookings-message">{message}</div>}

        {bookings.length === 0 ? (
          <section className="booking-empty">
            <div className="booking-empty-icon">✈</div>
            <h2>No bookings yet</h2>
            <p>Your confirmed stays will appear here when you book a hotel.</p>
            <Link to="/" className="booking-primary-button">Explore Travora</Link>
          </section>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => (
              <article className="booking-card" key={booking._id}>
                <div className="booking-card-top">
                  <div>
                    <span className="booking-label">HOTEL STAY</span>
                    <h2>{booking.hotel?.name || 'Hotel'}</h2>
                    <p className="booking-location">
                      {[booking.hotel?.city, booking.hotel?.country]
                        .filter(Boolean)
                        .join(', ') || 'Location unavailable'}
                    </p>
                  </div>
                  <span className={`booking-status ${String(booking.bookingStatus || 'Pending').toLowerCase()}`}>
                    {booking.bookingStatus || 'Pending'}
                  </span>
                </div>

                <div className="booking-details">
                  <div>
                    <span>Check-in</span>
                    <strong>{new Date(booking.checkIn).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <span>Check-out</span>
                    <strong>{new Date(booking.checkOut).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <span>Room</span>
                    <strong>{booking.roomType}</strong>
                  </div>
                  <div>
                    <span>Guests / rooms</span>
                    <strong>{booking.numberOfGuests} guests · {booking.numberOfRooms} rooms</strong>
                  </div>
                </div>

                <div className="booking-card-bottom">
                  <span>
                    Total <strong>₹{Number(booking.totalPrice || 0).toLocaleString()}</strong>
                  </span>
                  <span>Payment <strong>{booking.paymentStatus || 'Pending'}</strong></span>
                  {booking.bookingStatus === 'Confirmed' && booking.paymentStatus !== 'Paid' && booking.paymentStatus !== 'Refunded' && (
                    <button className="booking-primary-button" disabled={Boolean(payingBooking)} onClick={() => payForBooking(booking._id)}>
                      {payingBooking === booking._id ? 'Opening payment…' : 'Pay with Razorpay'}
                    </button>
                  )}
                  {booking.razorpayOrderId && booking.paymentStatus !== 'Paid' && (
                    <button className="booking-cancel-button" disabled={Boolean(payingBooking)} onClick={async () => {
                      try { await checkPayment(booking._id) }
                      catch (error) { setMessage(error.response?.data?.message || 'Could not check payment status.') }
                    }}>Check payment status</button>
                  )}
                  {booking.bookingStatus !== 'Cancelled' &&
                    booking.bookingStatus !== 'Completed' && !booking.razorpayOrderId && booking.paymentStatus !== 'Paid' && (
                      <button
                        className="booking-cancel-button"
                        onClick={() => setConfirmingCancellation(booking._id)}
                      >
                        Cancel booking
                      </button>
                    )}
                </div>
                {confirmingCancellation === booking._id && (
                  <div className="booking-confirm-box" role="group" aria-label="Confirm booking cancellation">
                    <p>Are you sure you want to cancel this booking?</p>
                    <div>
                      <button className="booking-confirm-yes" onClick={() => cancelBooking(booking._id)} disabled={cancellingBooking === booking._id}>
                        {cancellingBooking === booking._id ? 'Cancelling…' : 'Yes, cancel booking'}
                      </button>
                      <button className="booking-confirm-no" onClick={() => setConfirmingCancellation('')} disabled={cancellingBooking === booking._id}>
                        Keep booking
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default MyBookings
