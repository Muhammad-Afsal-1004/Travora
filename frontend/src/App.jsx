import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'
import MyBookings from './pages/MyBookings'
import SavedPlaces from './pages/SavedPlaces'
import Munnar from './pages/destinations/Munnar'
import HotelBooking from './pages/HotelBooking'
import Alleppey from './pages/destinations/Alleppey'
import Wayanad from './pages/destinations/Wayanad'
import AllDestinations from './pages/AllDestinations'
import Admin from './pages/Admin'
import AdminLogin from './pages/AdminLogin'
import ManagedDestination from './pages/ManagedDestination'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/saved-places" element={<SavedPlaces />} />
      <Route path="/saved-hotels" element={<SavedPlaces />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/destinations/munnar" element={<Munnar />} />
<Route path="/hotels/:hotelId" element={<HotelBooking />} />
<Route path="/destinations/alleppey" element={<Alleppey />} />
<Route path="/destinations/wayanad" element={<Wayanad />} />
      <Route path="/destinations/:slug" element={<ManagedDestination />} />
      <Route path="/destinations" element={<AllDestinations />} />
    </Routes>
  )
}

export default App
