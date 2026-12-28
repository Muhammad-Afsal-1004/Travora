import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Admin.css'

const emptyHotel = {
  name: '', description: '', country: 'India', city: '', address: '',
  imagesText: '', amenitiesText: '',
  roomsText: 'Standard AC Room | 4000 | 2 | 3',
}

const formatDate = (value) => value ? new Date(value).toLocaleDateString() : '—'

function Admin() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [allowed, setAllowed] = useState(false)
  const [notice, setNotice] = useState('')
  const [hotels, setHotels] = useState([])
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [hotelForm, setHotelForm] = useState(emptyHotel)
  const [editingHotel, setEditingHotel] = useState('')
  const [saving, setSaving] = useState(false)

  const loadAdminData = async () => {
    const results = await Promise.allSettled([
      API.get('/hotels/admin/all'),
      API.get('/bookings/admin/all'),
      API.get('/reviews/admin/all'),
    ])
    if (results[0].status === 'fulfilled') setHotels(results[0].value.data.hotels || [])
    if (results[1].status === 'fulfilled') setBookings(results[1].value.data.bookings || [])
    if (results[2].status === 'fulfilled') setReviews(results[2].value.data.reviews || [])

    if (results.some((result) => result.status === 'rejected')) {
      const firstError = results.find((result) => result.status === 'rejected')
      setNotice(firstError.reason.response?.data?.message || 'Some admin information could not load.')
    }
  }

  useEffect(() => {
    const checkAccess = async () => {
      if (!localStorage.getItem('token')) {
        navigate('/admin/login')
        return
      }
      try {
        const response = await API.get('/users/profile')
        if (response.data.user?.role !== 'admin') {
          setNotice('This account does not have admin access.')
          setLoading(false)
          return
        }
        setAllowed(true)
        await loadAdminData()
      } catch (error) {
        setNotice(error.response?.data?.message || 'Could not verify admin access. Sign in again.')
      } finally {
        setLoading(false)
      }
    }
    checkAccess()
  }, [navigate])

  const saveHotel = async (event) => {
    event.preventDefault()
    const imageUrls = hotelForm.imagesText.split('\n').map((value) => value.trim()).filter(Boolean)
    const validImageUrls = imageUrls.every((value) => /^https?:\/\//i.test(value))
    if (imageUrls.length === 0 || !validImageUrls) {
      setNotice('Add at least one full hotel photo URL starting with http:// or https://.')
      return
    }

    const roomTypes = hotelForm.roomsText.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
      const [name, price, capacity, totalRooms] = line.split('|').map((value) => value.trim())
      return { name, pricePerNight: Number(price), capacity: Number(capacity), totalRooms: Number(totalRooms) }
    })
    if (roomTypes.some((room) => !room.name || !Number.isFinite(room.pricePerNight) || !Number.isFinite(room.capacity) || !Number.isFinite(room.totalRooms))) {
      setNotice('Check each room line. Use: Room name | price per night | guests | rooms.')
      return
    }

    const payload = {
      name: hotelForm.name,
      description: hotelForm.description,
      country: hotelForm.country,
      city: hotelForm.city,
      address: hotelForm.address,
      images: imageUrls,
      amenities: hotelForm.amenitiesText.split(',').map((value) => value.trim()).filter(Boolean),
      roomTypes,
    }
    setSaving(true)
    setNotice('')
    try {
      const action = editingHotel
        ? API.put(`/hotels/${editingHotel}`, { ...payload, isActive: hotelForm.isActive !== false })
        : API.post('/hotels', payload)
      await action
      setHotelForm(emptyHotel)
      setEditingHotel('')
      setNotice('Hotel saved.')
      await loadAdminData()
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not save hotel.')
    } finally {
      setSaving(false)
    }
  }

  const editHotel = (hotel) => {
    setHotelForm({
      name: hotel.name || '', description: hotel.description || '', country: hotel.country || '',
      city: hotel.city || '', address: hotel.address || '', imagesText: (hotel.images || []).join('\n'),
      amenitiesText: (hotel.amenities || []).join(', '),
      roomsText: (hotel.roomTypes || []).map((room) => `${room.name} | ${room.pricePerNight} | ${room.capacity} | ${room.totalRooms}`).join('\n'),
      isActive: hotel.isActive,
    })
    setEditingHotel(hotel._id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deactivateHotel = async (hotel) => {
    if (!window.confirm(`Remove ${hotel.name} from public hotel listings?`)) return
    try {
      await API.delete(`/hotels/${hotel._id}`)
      setNotice('Hotel hidden from public listings. Existing booking records remain.')
      await loadAdminData()
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not update hotel.')
    }
  }

  const updateBookingStatus = async (id, bookingStatus) => {
    try {
      await API.patch(`/bookings/admin/${id}/status`, { bookingStatus })
      setBookings((current) => current.map((booking) => booking._id === id ? { ...booking, bookingStatus } : booking))
      setNotice('Request status updated. This does not contact the hotel.')
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not update booking request.')
    }
  }

  const removeReview = async (review) => {
    if (!window.confirm('Remove this user comment and rating?')) return
    try {
      await API.delete(`/reviews/admin/${review.kind}/${review._id}`)
      setReviews((current) => current.filter((item) => item._id !== review._id || item.kind !== review.kind))
      setNotice('Review removed.')
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not remove review.')
    }
  }

  if (loading) return <main className="admin-page"><p className="admin-loading">Loading admin area…</p></main>
  if (!allowed) {
    return (
      <main className="admin-page">
        <div className="admin-denied"><Link to="/">← Back to Travora</Link><h1>Admin access</h1><p>{notice || 'This account is not an administrator.'}</p></div>
      </main>
    )
  }

  const tabs = [
    ['overview', 'Overview'], ['hotels', 'Hotels'],
    ['bookings', 'Booking requests'], ['reviews', 'Reviews'],
  ]

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <Link className="admin-back" to="/">← Back to Travora</Link>
        <header className="admin-heading">
          <div><span>TRAVORA MANAGEMENT</span><h1>Admin dashboard</h1><p>Manage hotels, booking requests, and traveler feedback.</p></div>
        </header>
        {notice && <div className="admin-notice" role="status">{notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button></div>}

        <nav className="admin-tabs" aria-label="Admin sections">
          {tabs.map(([id, label]) => <button type="button" key={id} className={activeTab === id ? 'active' : ''} onClick={() => setActiveTab(id)}>{label}</button>)}
        </nav>

        {activeTab === 'overview' && (
          <section className="admin-overview">
            <button onClick={() => setActiveTab('hotels')}><strong>{hotels.filter((hotel) => hotel.isActive).length}</strong><span>Active hotels</span></button>
            <button onClick={() => setActiveTab('bookings')}><strong>{bookings.filter((booking) => booking.bookingStatus === 'Pending').length}</strong><span>Pending requests</span></button>
            <button onClick={() => setActiveTab('reviews')}><strong>{reviews.length}</strong><span>User reviews</span></button>
            <p>Hotel requests are stored in Travora. Updating a request here does not contact the hotel or take payment.</p>
          </section>
        )}

        {activeTab === 'hotels' && (
          <section className="admin-section">
            <h2>{editingHotel ? 'Edit hotel / stay' : 'Add a hotel / stay'}</h2>
            <form className="admin-form" onSubmit={saveHotel}>
              <label>Name<input required value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} /></label>
              <label>Destination / city<input required value={hotelForm.city} onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })} placeholder="Munnar" /></label>
              <label>Country<input required value={hotelForm.country} onChange={(e) => setHotelForm({ ...hotelForm, country: e.target.value })} /></label>
              <label>Address<input required value={hotelForm.address} onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })} /></label>
              <label className="wide">Description<textarea required value={hotelForm.description} onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })} /></label>
              <label className="wide">Hotel photo URLs<textarea required value={hotelForm.imagesText} onChange={(e) => setHotelForm({ ...hotelForm, imagesText: e.target.value })} placeholder="Paste one full image URL per line" /></label>
              <label className="wide">Amenities<input value={hotelForm.amenitiesText} onChange={(e) => setHotelForm({ ...hotelForm, amenitiesText: e.target.value })} placeholder="Wi-Fi, Breakfast, Parking" /></label>
              <label className="wide">Room options<textarea required value={hotelForm.roomsText} onChange={(e) => setHotelForm({ ...hotelForm, roomsText: e.target.value })} placeholder={'One room per line: Standard AC Room | 4000 | 2 | 3\nFamily Non-AC Room | 6000 | 4 | 2'} /></label>
              {editingHotel && <label className="admin-check"><input type="checkbox" checked={hotelForm.isActive !== false} onChange={(e) => setHotelForm({ ...hotelForm, isActive: e.target.checked })} /> Show this hotel publicly</label>}
              <div className="admin-form-actions"><button disabled={saving}>{saving ? 'Saving…' : editingHotel ? 'Save changes' : 'Add hotel'}</button>{editingHotel && <button type="button" className="secondary" onClick={() => { setHotelForm(emptyHotel); setEditingHotel('') }}>Cancel edit</button>}</div>
            </form>
            <h2>Hotel records</h2>
            <div className="admin-record-list">{hotels.map((hotel) => <article className="admin-record" key={hotel._id}><div><strong>{hotel.name} {!hotel.isActive && <em>Hidden</em>}</strong><span>{hotel.city}, {hotel.country} · {hotel.roomTypes?.length || 0} room types</span></div><div className="admin-record-actions"><button onClick={() => editHotel(hotel)}>Edit</button>{hotel.isActive && <button className="danger" onClick={() => deactivateHotel(hotel)}>Hide</button>}</div></article>)}{hotels.length === 0 && <p>No hotels have been added yet.</p>}</div>
          </section>
        )}

        {activeTab === 'bookings' && (
          <section className="admin-section">
            <h2>Booking requests</h2>
            <p className="admin-help">Statuses are Travora records only; they do not contact the hotel or collect payment.</p>
            <div className="admin-record-list">{bookings.map((booking) => <article className="admin-booking" key={booking._id}>
              <div className="admin-booking-main"><strong>{booking.hotel?.name || 'Hotel unavailable'} · {booking.hotel?.city || ''}</strong><span>{booking.user?.name || 'Traveler'} · {booking.user?.email || 'No email'}</span><span>{formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {booking.roomType}</span><span>{booking.numberOfRooms} room(s), {booking.numberOfGuests} guest(s) · ₹{Number(booking.totalPrice || 0).toLocaleString('en-IN')}</span></div>
              <label className="admin-status">Status<select value={booking.bookingStatus} onChange={(e) => updateBookingStatus(booking._id, e.target.value)}>{['Pending', 'Confirmed', 'Cancelled', 'Completed'].map((status) => <option key={status}>{status}</option>)}</select></label>
            </article>)}{bookings.length === 0 && <p>No booking requests yet.</p>}</div>
          </section>
        )}

        {activeTab === 'reviews' && (
          <section className="admin-section">
            <h2>User ratings and comments</h2>
            <div className="admin-record-list">{reviews.map((review) => <article className="admin-review" key={`${review.kind}-${review._id}`}><div className="admin-review-top"><strong>{review.targetName}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><p>{review.comment}</p><small>{review.user?.name || 'Traveler'} · {review.user?.email || ''} · {formatDate(review.createdAt)}</small><button className="danger" onClick={() => removeReview(review)}>Remove review</button></article>)}{reviews.length === 0 && <p>No user reviews yet.</p>}</div>
          </section>
        )}
      </div>
    </main>
  )
}

export default Admin
