
import '../App.css'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import destinations from './destinationsData'
import DestinationSaveButton from './DestinationSaveButton'
import DestinationRating from './DestinationRating'

const hotels = [
  {
    name: 'Mountain View Resort',
    location: 'Munnar, Kerala',
    price: '₹3,500',
    image: 'photo-1566073771259-6a8506099945',
  },
  {
    name: 'Ocean Breeze Villa',
    location: 'Bali, Indonesia',
    price: '₹5,200',
    image: 'photo-1571896349842-33c89424de2d',
  },
]

function Home() {
    const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [destinationQuery, setDestinationQuery] = useState('')
  const [searchError, setSearchError] = useState('')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [assistantMessages, setAssistantMessages] = useState([])
  const [assistantSending, setAssistantSending] = useState(false)
  const [assistantError, setAssistantError] = useState('')
  const [assistantChoices, setAssistantChoices] = useState([])
  const [assistantStep, setAssistantStep] = useState('start')

  useEffect(() => {
    if (!localStorage.getItem('token')) return

    API.get('/users/profile')
      .then((response) => setUser(response.data.user))
      .catch(() => {
        localStorage.removeItem('token')
        setUser(null)
      })
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/')
  }

  const searchDestination = (event) => {
    event.preventDefault()
    const query = destinationQuery.trim().toLowerCase()
    if (!query) {
      setSearchError('Enter a destination to search.')
      return
    }

    const exact = destinations.find((place) => place.name.toLowerCase() === query || place.slug === query)
    const matches = destinations.filter((place) => place.name.toLowerCase().includes(query))
    const match = exact || (matches.length === 1 ? matches[0] : null)
    if (!match) {
      setSearchError(matches.length > 1 ? 'Choose a more specific destination.' : 'No destination found. Try a place from the list.')
      return
    }

    setSearchError('')
    navigate(match.path)
  }

  const goBackInAssistant = () => {
    if (assistantSending) return
    setAssistantMessages([{
      role: 'model',
      text: 'Welcome to Travora! Where would you like to explore? Choose an option below, or type your travel question.',
    }])
    setAssistantError('')
    setAssistantChoices([
      'Find a destination by month',
      'Find a destination by stay budget',
      'Plan by number of days',
    ])
    setAssistantStep('start')
  }

  const sendAssistantMessage = async (suggestedText) => {
    const text = String(suggestedText ?? '').trim()
    if (!text || assistantSending) return

    const nextMessages = [...assistantMessages, { role: 'user', text }]
    setAssistantMessages(nextMessages)
    setAssistantError('')
    setAssistantChoices([])
    setAssistantStep('chat')
    setAssistantSending(true)

    try {
      const response = await API.post('/ai/chat', { messages: nextMessages })
      setAssistantMessages([...nextMessages, { role: 'model', text: response.data.reply }])
    } catch (error) {
      setAssistantError(
        error.response?.data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'The assistant took too long to respond. Please try again.'
          : 'Could not reach the assistant. Check that the backend is running, then try again.'),
      )
    } finally {
      setAssistantSending(false)
    }
  }

  const openAssistant = () => {
    setAssistantOpen(true)
    if (assistantMessages.length === 0) {
      setAssistantMessages([{
        role: 'model',
        text: 'Welcome to Travora! Where would you like to explore? Choose an option below, or type your travel question.',
      }])
      setAssistantChoices([
        'Find a destination by month',
        'Find a destination by stay budget',
        'Plan by number of days',
      ])
      setAssistantStep('start')
    }
  }

  const chooseAssistantOption = (choice) => {
    if (choice === 'Find a destination by month') {
      setAssistantMessages((current) => [...current, { role: 'user', text: choice }, { role: 'model', text: 'Which part of the year are you planning to travel?' }])
      setAssistantChoices(['January–February', 'March–April', 'May–June', 'July–August', 'September–October', 'November–December'])
      setAssistantStep('month')
      return
    }

    if (assistantStep === 'month') {
      const monthSuggestions = {
        'January–February': {
          text: 'Munnar’s cooler hill weather makes it a strong pick for these months:',
          places: ['Munnar'],
        },
        'March–April': {
          text: 'Wayanad is within its recommended October–May sightseeing season:',
          places: ['Wayanad'],
        },
        'May–June': {
          text: 'June is the monsoon-season fit here (May is not the peak): Athirappilly (June–September), Peermade (June–August), Dhoni Waterfalls (June–October), and Palaruvi Waterfalls (June–January). Waterfall visits can be affected by rain and access rules:',
          places: ['Athirappilly', 'Peermade', 'Dhoni Waterfalls', 'Palaruvi Waterfalls'],
        },
        'July–August': {
          text: 'Good seasonal fits are Peermade (June–August), Dhoni Waterfalls (June–October), Palaruvi Waterfalls (June–January), and Kumarakom for birdwatching (June–August). Heavy rain may affect trails; Kumarakom backwater cruising is not available during the southwest monsoon:',
          places: ['Peermade', 'Dhoni Waterfalls', 'Palaruvi Waterfalls', 'Kumarakom'],
        },
        'September–October': {
          text: 'For September, Athirappilly and Palaruvi are still in their waterfall season. Dhoni Waterfalls is recommended through October. For October’s drier hill-station season, Wayanad and Vagamon are also good picks:',
          places: ['Athirappilly', 'Palaruvi Waterfalls', 'Dhoni Waterfalls', 'Wayanad', 'Vagamon'],
        },
        'November–December': {
          text: 'Strong recommendation: Alleppey. November and December fall within its recommended October–March season, with pleasant weather for backwaters and outdoor exploring:',
          places: ['Alleppey'],
        },
      }
      const suggestion = monthSuggestions[choice]
      const nextStep = suggestion.places.length ? ' Choose a destination to continue.' : ''
      setAssistantMessages((current) => [...current, { role: 'user', text: choice }, { role: 'model', text: `${suggestion.text}${nextStep}` }])
      setAssistantChoices(suggestion.places)
      setAssistantStep('destination')
      return
    }

    if (choice === 'Find a destination by stay budget') {
      setAssistantMessages((current) => [...current, { role: 'user', text: choice }, { role: 'model', text: 'Choose your approximate stay budget per room, per night. Travora can then suggest a destination and show its listed stays.' }])
      setAssistantChoices(['Under ₹4,000 / night', '₹4,000–₹7,000 / night', 'Over ₹7,000 / night'])
      setAssistantStep('budget')
      return
    }

    if (assistantStep === 'budget') {
      const budgetPrompt = `My approximate stay budget is ${choice}, per room per night. Suggest which of Travora's Kerala destinations (Munnar, Alleppey, Wayanad, Athirappilly, Kumarakom, Vagamon, Peermade, Dhoni Waterfalls, or Palaruvi Waterfalls) I should explore. Explain that I should check the listed room price on the destination page, and do not claim availability or confirmed prices.`
      sendAssistantMessage(budgetPrompt)
      return
    }

    if (choice === 'Plan by number of days') {
      setAssistantMessages((current) => [...current, { role: 'user', text: choice }, { role: 'model', text: 'How much time do you have for your trip?' }])
      setAssistantChoices(['1–2 days', '3–4 days', '5 or more days'])
      setAssistantStep('days')
      return
    }

    if (assistantStep === 'days') {
      sendAssistantMessage(`Suggest a practical Kerala trip plan for ${choice}, choosing between Travora's Munnar, Alleppey, Wayanad, Athirappilly, Kumarakom, Vagamon, Peermade, Dhoni Waterfalls, and Palaruvi Waterfalls pages. Keep travel time between places in mind and do not invent live details.`)
      return
    }

    if (['Munnar', 'Alleppey', 'Wayanad', 'Athirappilly', 'Kumarakom', 'Vagamon', 'Peermade', 'Dhoni Waterfalls', 'Palaruvi Waterfalls'].includes(choice)) {
      setAssistantMessages((current) => [...current, { role: 'user', text: choice }, { role: 'model', text: `What would you like to do next in ${choice}?` }])
      setAssistantChoices([`Plan a trip to ${choice}`, `See things to explore in ${choice}`, `View nearby stays in ${choice}`])
      setAssistantStep('destination-action')
      return
    }

    if (choice.startsWith('View nearby stays in ')) {
      const destination = choice.replace('View nearby stays in ', '').toLowerCase()
      const destinationPage = destinations.find((place) => place.name.toLowerCase() === destination)
      setAssistantOpen(false)
      navigate(destinationPage?.path || `/destinations/${destination}`)
      return
    }

    if (choice.startsWith('Plan a trip to ') || choice.startsWith('See things to explore in ')) {
      sendAssistantMessage(`${choice}. Keep the answer concise and remind me to check the destination page for current listed stays.`)
    }
  }
  return (
    <div className="travora">

      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg travora-navbar">
        <div className="container">
          <a className="navbar-brand travora-logo" href="/">
            Travora
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#travoraNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="travoraNav">
            <ul className="navbar-nav mx-auto gap-lg-4">
              <li className="nav-item">
                <a className="nav-link active" href="/">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#destinations">Destinations</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#ai-guide">AI Travel Guide</a>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2">
  {user ? (
    <div className="dropdown">
      <button
        className="profile-menu-button dropdown-toggle"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <span className="nav-avatar">
          {(user.name || 'T').trim().charAt(0).toUpperCase()}
        </span>
        <span className="profile-menu-name">{user.name}</span>
      </button>

      <ul className="dropdown-menu dropdown-menu-end profile-dropdown">
        <li className="profile-dropdown-heading">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </li>
        <li><hr className="dropdown-divider" /></li>
        <li>
          <Link className="dropdown-item" to="/profile">My Profile</Link>
        </li>
        <li>
          <Link className="dropdown-item" to="/my-bookings">My Bookings</Link>
        </li>
        <li>
          <Link className="dropdown-item" to="/saved-places">Saved Places</Link>
        </li>
        {user.role === 'admin' && <li><Link className="dropdown-item" to="/admin">Admin dashboard</Link></li>}
        
        <li><hr className="dropdown-divider" /></li>
        <li>
          <button className="dropdown-item profile-logout" onClick={handleLogout}>
            Log out
          </button>
        </li>
      </ul>
    </div>
  ) : (
    <>
      <Link to="/login" className="btn login-btn">Log in</Link>
      <Link to="/register" className="btn signup-btn">Sign up</Link>
    </>
  )}

</div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-overlay"></div>

        <div className="container hero-content">
          <span className="hero-label">
            DISCOVER YOUR NEXT ADVENTURE
          </span>

          <h1>
            The world is<br />
            waiting <span>for you.</span>
          </h1>

          <p>
            Discover extraordinary places and plan your
            next unforgettable journey with Travora.
          </p>

          <a href="#destinations" className="btn hero-btn">
            Explore destinations <span>→</span>
          </a>
        </div>
      </section>

      {/* SEARCH PANEL */}
      <section className="container search-wrapper">
        <form className="search-panel" onSubmit={searchDestination}>
          <label className="search-item">
            <span>📍</span>
            <div>
              <small>Destination</small>
              <input
                placeholder="Where do you want to go?"
                value={destinationQuery}
                onChange={(event) => {
                  setDestinationQuery(event.target.value)
                  setSearchError('')
                }}
                list="destination-options"
              />
              <datalist id="destination-options">
                {destinations.map((place) => <option key={place.slug} value={place.name} />)}
              </datalist>
            </div>
          </label>
          <button type="submit" className="search-btn">
            Search
          </button>
        </form>
        {searchError && <p role="alert">{searchError}</p>}
      </section>

      {/* DESTINATIONS */}
      <section className="section-spacing" id="destinations">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">EXPLORE THE WORLD</span>
              <h2>Discover popular destinations</h2>
              <p>Places that make every journey unforgettable.</p>
            </div>

            <Link to="/destinations" className="view-link">
              View all destinations →
            </Link>
          </div>

          <div className="row g-4">
            {destinations.slice(0, 3).map((place) => (
    <div className="col-md-4" key={place.name}>
      <div className="destination-card">
          <Link
            to={place.path}
            className="destination-card-hit-area"
            aria-label={`Explore ${place.name}`}
          />
        <DestinationSaveButton slug={place.slug} name={place.name} className="destination-save-card" />

        <img
          src={`https://images.unsplash.com/${place.image}?auto=format&fit=crop&w=900&q=85`}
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
      </section>

      
      {/* AI TRAVEL ASSISTANT */}
      <section className="container ai-section" id="ai-guide">
        <div className="ai-content">
          <span className="section-label">YOUR SMART TRAVEL COMPANION</span>
          <h2>Not sure where to go?</h2>
          <p>
            Meet your AI Travel Assistant. Ask anything about destinations,
            travel experiences and places worth exploring.
          </p>
          <button className="ai-btn" onClick={openAssistant}>
            <span>✦</span> Chat with AI Assistant
          </button>
        </div>

        <div className="ai-visual">
          <div className="ai-icon">✦</div>
          <h4>Your next adventure starts here.</h4>
          <p>Ask. Discover. Explore.</p>
        </div>
      </section>

      {assistantOpen && (
        <section className="travora-chat" aria-label="Travora AI travel assistant">
          <header className="travora-chat-header">
            <div>
              <strong>Travora Travel Assistant</strong>
              <span>Ask about destinations and trip planning</span>
            </div>
            <button type="button" onClick={() => setAssistantOpen(false)} aria-label="Close assistant">×</button>
          </header>
          {assistantStep !== 'start' && (
            <div className="travora-chat-back-row">
              <button
                type="button"
                onClick={goBackInAssistant}
                disabled={assistantSending}
              >
                ← Back to options
              </button>
            </div>
          )}
          <div className="travora-chat-messages" aria-live="polite">
            {assistantMessages.length === 0 && (
              <p className="travora-chat-welcome">Hi! Where would you like to explore?</p>
            )}
            {assistantMessages.map((message, index) => (
              <p className={`travora-chat-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.text}
              </p>
            ))}
            {assistantChoices.length > 0 && (
              <div className="travora-chat-prompts">
                {assistantChoices.map((choice) => (
                  <button
                    type="button"
                    className="travora-chat-prompt"
                    key={choice}
                    disabled={assistantSending}
                    onClick={() => chooseAssistantOption(choice)}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            )}
            {assistantSending && <p className="travora-chat-status">Thinking…</p>}
            {assistantError && <p className="travora-chat-error">{assistantError}</p>}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="travora-footer">
        <div className="container">
          <div className="row g-4">

            <div className="col-md-5">
              <h3>Travora</h3>
              <p>
                Discover extraordinary places and create
                unforgettable memories around the world.
              </p>
            </div>

            <div className="col-md-3">
              <h5>Explore</h5>
              <a href="#destinations">Destinations</a>
              <a href="#ai-guide">AI Travel Guide</a>
            </div>

            <div className="col-md-4">
              <h5>Contact</h5>
              <p>Travel with confidence. Explore with Travora.</p>
            </div>

          </div>

          <hr />

          <div className="footer-bottom">
            <span>© 2026 Travora. All rights reserved.</span>
            <span>Explore More. Travel Smarter.</span>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default Home
