import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function BookParcelPage() {
  const { token, logout } = useAuth()
  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [trackingId, setTrackingId] = useState('')

  const weight = Number(weightKg) || 0
  const estimate = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))

  useEffect(() => {
    let active = true
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs')
        if (active) {
          setHubs(data.hubs.filter((hub) => hub.isOperational))
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadHubs()
    return () => { active = false }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setTrackingId('')
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType }),
      })
      const data = await response.json()
      if (response.status === 401) {
        logout()
        return
      }
      if (!response.ok) throw new Error(data.message || 'Unable to book parcel')
      setTrackingId(data.parcel.trackingId)
      setDestinationCity('')
      setWeightKg('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="content-card">
      <p className="eyebrow">New delivery</p>
      <h1>Book a parcel</h1>
      <p className="muted">Choose an operational hub and enter the parcel details.</p>
      {loading ? <p className="notice">Loading hubs…</p> : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>Origin hub
            <select value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name} — {hub.city}</option>)}
            </select>
          </label>
          <label>Destination city
            <input value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} required />
          </label>
          <label>Weight (kg)
            <input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} required />
          </label>
          <label>Service type
            <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
          <p className="estimate">Estimated charge: <strong>₹{estimate}</strong></p>
          {error && <p className="error-message" role="alert">{error}</p>}
          {trackingId && <p className="success-message">Parcel booked. Tracking ID: <strong>{trackingId}</strong></p>}
          <button className="button" type="submit" disabled={hubs.length === 0}>Book parcel</button>
        </form>
      )}
      {!loading && hubs.length === 0 && !error && <p className="notice">No operational hubs are available.</p>}
    </section>
  )
}

export default BookParcelPage
