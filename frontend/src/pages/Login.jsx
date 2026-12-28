import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await API.post('/users/login', formData)
      const token = response.data.token

      if (!token) {
        throw new Error('The server did not return a login token.')
      }

      localStorage.setItem('token', token)

      // Confirm the saved token can access the protected profile endpoint.
      await API.get('/users/profile')

      navigate('/')
    } catch (error) {
      localStorage.removeItem('token')
      setMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Login failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">Travora</div>
        <h2>Welcome Back</h2>
        <p className="login-subtitle">Sign in to continue your journey.</p>

        {message && <div className="alert alert-danger">{message}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            name="email"
            className="form-control"
            placeholder="example@gmail.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            className="form-control"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Link to="/forgot-password" className="forgot-password">
            Forgot Password?
          </Link>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? 'Checking your account…' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          Don&apos;t have an account? <Link to="/register">Create Account</Link>
        </div>

        <Link to="/" className="login-back">
          ← Back to Travora
        </Link>
      </div>
    </div>
  )
}

export default Login