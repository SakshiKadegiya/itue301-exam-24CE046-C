import { useMemo, useState } from 'react'
import { AuthContext } from './AuthContextCore'

function readSavedSession() {
  try {
    return JSON.parse(localStorage.getItem('swiftparcel-session')) || {}
  } catch (error) {
    console.error('Unable to read the saved SwiftParcel session:', error)
    return {}
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSavedSession)

  function login(customer, token) {
    const nextSession = { customer, token, role: customer.role }
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession))
    setSession(nextSession)
  }

  function logout() {
    localStorage.removeItem('swiftparcel-session')
    setSession({})
  }

  const value = useMemo(() => ({
    customer: session.customer || null,
    token: session.token || null,
    role: session.role || session.customer?.role || null,
    login,
    logout,
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
