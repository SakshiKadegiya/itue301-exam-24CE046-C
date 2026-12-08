import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard'
import { useAuth } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    let active = true
    let refreshTimer
    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Request failed')
        if (active) {
          setParcels(data.parcels)
          setError('')
        }
      } catch {
        if (active) setError('Unable to load your parcels. Please try again.')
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

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId)
    if (!parcel) return
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to cancel parcel')
      setParcels((current) => current.map((item) => item._id === data.parcel._id ? data.parcel : item))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const visibleParcels = statusFilter === 'All'
    ? parcels
    : parcels.filter((parcel) => parcel.status === statusFilter)

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Delivery history</p>
          <h1>My parcels</h1>
          <p className="muted">Tracking status refreshes automatically every 10 seconds.</p>
        </div>
        <label className="filter-label">Filter by status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {loading && <p className="notice">Loading your parcels…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && visibleParcels.length === 0 && <p className="notice">No parcels found for this filter.</p>}
      <div className="parcel-list">
        {visibleParcels.map((parcel) => (
          <ParcelCard key={parcel._id} {...parcel} onCancel={cancelParcel} />
        ))}
      </div>
    </section>
  )
}

export default MyParcelsPage
