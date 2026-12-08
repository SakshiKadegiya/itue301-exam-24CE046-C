import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

function AgentPanel() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    let active = true
    let refreshTimer

    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Unable to load parcels')
        if (active) {
          setParcels(data.parcels)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) {
          setLoading(false)
          refreshTimer = window.setTimeout(loadParcels, 10000)
        }
      }
    }

    loadParcels()
    return () => {
      active = false
      window.clearTimeout(refreshTimer)
    }
  }, [token, logout, navigate])

  async function advanceParcel(parcel) {
    const nextIndex = STATUS_FLOW.indexOf(parcel.status) + 1
    const nextStatus = STATUS_FLOW[nextIndex]
    if (!nextStatus) return

    setUpdatingId(parcel._id)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update parcel')
      setParcels((current) => current.map((item) => item._id === data.parcel._id ? data.parcel : item))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Delivery team</p>
          <h1>Agent panel</h1>
          <p className="muted">Parcel list refreshes automatically every 10 seconds.</p>
        </div>
      </div>
      {loading && <p className="notice">Loading parcels…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && parcels.length === 0 && !error && <p className="notice">No parcels to update.</p>}
      <div className="parcel-list">
        {parcels.map((parcel) => {
          const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(parcel.status) + 1]
          return (
            <article className="parcel-card" key={parcel._id}>
              <div className="parcel-heading">
                <h2>{parcel.trackingId}</h2>
                <span className={`status-pill ${parcel.status}`}>{parcel.status}</span>
              </div>
              <p className="agent-parcel-info">
                {parcel.originHubId?.name || 'Origin hub'} to {parcel.destinationCity}
              </p>
              <p className="agent-parcel-info">{parcel.weightKg} kg · {parcel.serviceType}</p>
              {nextStatus ? (
                <button
                  className="button"
                  disabled={updatingId === parcel._id}
                  onClick={() => advanceParcel(parcel)}
                >
                  {updatingId === parcel._id ? 'Updating…' : `Move to ${nextStatus}`}
                </button>
              ) : <p className="success-message">This parcel has reached its final status.</p>}
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default AgentPanel
