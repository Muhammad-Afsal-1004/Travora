import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Register.css'

function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(300)

  useEffect(() => {
    if (step !== 2 || seconds <= 0) return undefined

    const timer = setInterval(() => {
      setSeconds((remaining) => remaining - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [step, seconds])

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const sendOTP = async (event) => {
    event.preventDefault()
    setMessage('')

    if (formData.password !== formData.confirmPassword) {
      setMessageType('error')
      setMessage('Your passwords do not match.')
      return
    }

    try {
      setLoading(true)
      await API.post('/otp/send', { email: formData.email })

      setStep(2)
      setSeconds(300)
      setMessageType('success')
      setMessage('A verification code has been sent to your email.')
    } catch (error) {
      setMessageType('error')
      setMessage(error.response?.data?.message || 'Unable to send the verification code.')
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async (event) => {
    event.preventDefault()
    setMessage('')

    try {
      setLoading(true)

      const verification = await API.post('/otp/verify', {
        email: formData.email,
        otp,
      })

      const { confirmPassword, ...userData } = formData

      await API.post('/users/register', {
        ...userData,
        verificationToken: verification.data.verificationToken,
      })

      setMessageType('success')
      setMessage('Your account is ready. Taking you to sign in…')

      setTimeout(() => navigate('/login'), 1400)
    } catch (error) {
      setMessageType('error')
      setMessage(
        error.response?.data?.message ||
          'We could not verify the code. Please check it and try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const resendOTP = async () => {
    try {
      setLoading(true)
      setMessage('')
      await API.post('/otp/send', { email: formData.email })
      setOtp('')
      setSeconds(300)
      setMessageType('success')
      setMessage('A new verification code has been sent.')
    } catch (error) {
      setMessageType('error')
      setMessage(error.response?.data?.message || 'Unable to resend the code.')
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60)
    const remainingSeconds = time % 60
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
  }

  return (
    <main className="signup-page">
      <section className="signup-shell">
        <aside className="signup-showcase">
          <Link className="signup-brand" to="/">Travora<span></span></Link>

          <div className="signup-showcase-copy">
            <span className="signup-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
            <h1>Make room for<br />new memories.</h1>
            <p>
              Create your Travora account and keep your travel plans,
              bookings, and favorite stays in one place.
            </p>
          </div>

          <div className="signup-showcase-footer">
            <span>Thoughtful journeys begin with Travora.</span>
          </div>
        </aside>

        <section className="signup-form-panel">
          <div className="signup-form-inner">
            <div className="signup-mobile-brand">
              <Link className="signup-brand" to="/">Travora<span></span></Link>
            </div>

            <div className="signup-step-label">
              <span className={step === 1 ? 'step-dot active' : 'step-dot'}>1</span>
              <i />
              <span className={step === 2 ? 'step-dot active' : 'step-dot'}>2</span>
              <span className="step-caption">
                {step === 1 ? 'Your details' : 'Email verification'}
              </span>
            </div>

            <span className="signup-eyebrow">WELCOME TO TRAVORA</span>
            <h2>{step === 1 ? 'Create your account' : 'Verify your email'}</h2>
            <p className="signup-intro">
              {step === 1
                ? 'A few details, then your next journey is closer.'
                : <>Enter the 6-digit code we sent to <strong>{formData.email}</strong>.</>}
            </p>

            {message && (
              <div className={`signup-message ${messageType}`} role="status">
                {message}
              </div>
            )}

            {step === 1 ? (
              <form className="signup-form" onSubmit={sendOTP}>
                <label htmlFor="signup-name">Full name</label>
                <input
                  id="signup-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="signup-phone">
                  Phone number 
                </label>
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />

                <div className="signup-two-fields">
                  <div>
                    <label htmlFor="signup-password">Password</label>
                    <input
                      id="signup-password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={8}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-confirm-password">Confirm password</label>
                    <input
                      id="signup-confirm-password"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Enter it again"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <button className="signup-submit" type="submit" disabled={loading}>
                  {loading ? 'Sending code…' : 'Continue with email'}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </form>
            ) : (
              <form className="signup-form" onSubmit={verifyOTP}>
                <label htmlFor="signup-otp">Verification code</label>
                <input
                  id="signup-otp"
                  className="signup-otp-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  maxLength={6}
                  required
                />

                <p className="signup-timer">
                  {seconds > 0
                    ? <>Code expires in <strong>{formatTime(seconds)}</strong></>
                    : 'The code has expired. Request a new one.'}
                </p>

                <button
                  className="signup-submit"
                  type="submit"
                  disabled={loading || seconds === 0 || otp.length !== 6}
                >
                  {loading ? 'Creating your account…' : 'Verify and create account'}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>

                <button
                  className="signup-resend"
                  type="button"
                  onClick={resendOTP}
                  disabled={loading}
                >
                  Resend code
                </button>

                <button
                  className="signup-edit"
                  type="button"
                  onClick={() => {
                    setStep(1)
                    setOtp('')
                    setMessage('')
                  }}
                >
                  Use a different email or edit details
                </button>
              </form>
            )}

            <p className="signup-login">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>

            <Link className="signup-back" to="/">← Back to Travora</Link>
          </div>
        </section>
      </section>
    </main>
  )
}

export default Register