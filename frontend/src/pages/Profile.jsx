import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Profile.css'

function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProfile = async () => {
      if (!localStorage.getItem('token')) {
        navigate('/login')
        return
      }

      try {
        const response = await API.get('/users/profile')
        setUser(response.data.user)
      } catch (requestError) {
        localStorage.removeItem('token')
        setError(
          requestError.response?.data?.message ||
            'Your session has expired. Please sign in again.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [navigate])

  if (loading) {
    return <main className="profile-page"><Link className="profile-back" to="/">← Back to Travora</Link><p>Loading your profile…</p></main>
  }

  if (error) {
    return (
      <main className="profile-page">
        <Link className="profile-back" to="/">← Back to Travora</Link>
        <div className="profile-card">
          <p>{error}</p>
          <Link className="profile-action" to="/login">Sign in</Link>
        </div>
      </main>
    )
  }

  if (!user) return null

  const initials = (user.name || 'Traveler')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <main className="profile-page">
      <Link className="profile-back" to="/">← Back to Travora</Link>
      <div className="profile-heading">
        <span>YOUR TRAVORA ACCOUNT</span>
        <h1>My Profile</h1>
        <p>Your account details for planning your next journey.</p>
      </div>

      <section className="profile-card">
        <div className="profile-identity">
          <div className="profile-avatar" aria-label={`Initials: ${initials}`}>
            {initials}
          </div>
          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="profile-details">
          <div>
            <span>Full name</span>
            <strong>{user.name || 'Not provided'}</strong>
          </div>
          <div>
            <span>Email address</span>
            <strong>{user.email || 'Not provided'}</strong>
          </div>
          <div>
            <span>Phone number</span>
            <strong>{user.phone || 'Not added yet'}</strong>
          </div>
          <div>
            <span>Account type</span>
            <strong>{user.role === 'admin' ? 'Administrator' : 'Traveler'}</strong>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Profile
