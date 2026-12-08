import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function ProtectedRoute({ children, role }) {
  const { token, role: currentRole } = useAuth()
  if (!token) return <Navigate to="/" replace />
  if (role && currentRole !== role) {
    const homeRoute = currentRole === 'agent' ? '/agent' : currentRole === 'admin' ? '/admin' : '/my-parcels'
    return <Navigate to={homeRoute} replace />
  }
  return children
}

export default ProtectedRoute
