import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function DestinationSaveButton({ slug, name, className = '' }) {
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const iconOnly = className.split(/\s+/).includes('destination-save-card')

  useEffect(() => {
    if (!localStorage.getItem('token')) return
    API.get('/users/saved-places')
      .then((response) => setSaved((response.data.places || []).includes(slug)))
      .catch(() => {})
  }, [slug])

  const toggleSaved = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }

    setBusy(true)
    setError('')
    try {
      if (saved) await API.delete(`/users/saved-places/${slug}`)
      else await API.post(`/users/saved-places/${slug}`)
      setSaved(!saved)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update saved places.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className={`destination-save-wrap ${className}`}>
      <button
        type="button"
        className="destination-save-button"
        onClick={toggleSaved}
        disabled={busy}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${name} from saved places` : `Save ${name}`}
        title={saved ? 'Remove from saved places' : 'Save this place'}
      >
        {iconOnly ? (saved ? '♥' : '♡') : (saved ? '♥ Saved' : '♡ Save place')}
      </button>
      {error && <span className="destination-save-error">{error}</span>}
    </span>
  )
}

export default DestinationSaveButton
