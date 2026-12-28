import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Login.css'

function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)
    try {
      const response = await API.post('/users/login', { email, password })
      if (!response.data.token) throw new Error('The server did not return a login token.')

      localStorage.setItem('token', response.data.token)
      const profile = await API.get('/users/profile')
      if (profile.data.user?.role !== 'admin') {
        localStorage.removeItem('token')
        setMessage('This account does not have admin access.')
        return
      }
      navigate('/admin')
    } catch (error) {
      localStorage.removeItem('token')
      setMessage(error.response?.data?.message || error.response?.data?.error || error.message || 'Sign in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">Travora</div>
        <h2>Welcome Admin</h2>
        <p className="login-subtitle">Sign in to manage Travora.</p>
        {message && <div className="alert alert-danger">{message}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email Address</label>
          <input id="admin-email" type="email" className="form-control" placeholder="Admin email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />

          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" className="form-control" placeholder="Enter admin password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Admin Sign In'}
          </button>
        </form>

        <Link to="/" className="login-back">← Back to Travora</Link>
      </div>
    </div>
  )
}

export default AdminLogin
