import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function LoginPage() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const [isRegistering, setIsRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to="/my-parcels" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegistering) {
        const registerResponse = await fetch(`${API_URL}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        const registered = await registerResponse.json()
        if (!registerResponse.ok) throw new Error(registered.message || 'Registration failed')
      }

      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Login failed')
      login(data.customer, data.token)
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  return (
    <section className="auth-card">
      <p className="eyebrow">SwiftParcel customer portal</p>
      <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">Book deliveries and follow every parcel in one place.</p>
      <form className="form-grid" onSubmit={handleSubmit}>
        {isRegistering && <>
          <label>Name<input name="name" value={form.name} onChange={updateField} required /></label>
          <label>Phone<input name="phone" value={form.phone} onChange={updateField} /></label>
        </>}
        <label>Email<input type="email" name="email" value={form.email} onChange={updateField} required /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={updateField} required minLength="6" /></label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Please wait…' : isRegistering ? 'Create account' : 'Log in'}
        </button>
      </form>
      <button className="text-button" onClick={() => setIsRegistering(!isRegistering)}>
        {isRegistering ? 'Already registered? Log in' : 'New customer? Create an account'}
      </button>
    </section>
  )
}

export default LoginPage
