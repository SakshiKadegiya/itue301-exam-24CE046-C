import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage from './pages/MyParcelsPage'
import AdminPanel from './pages/AdminPanel'
import './App.css'

const AgentPanel = lazy(() => import('./pages/AgentPanel'))

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="page-shell">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} />
            <Route path="/my-parcels" element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>} />
            <Route
              path="/agent"
              element={
                <ProtectedRoute role="agent">
                  <Suspense fallback={<p className="notice">Loading agent tools…</p>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
