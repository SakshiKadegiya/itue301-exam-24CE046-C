import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function NavBar() {
  const { customer, role, logout } = useAuth()

  return (
    <header className="topbar">
      <Link className="brand" to="/">SwiftParcel</Link>
      <nav aria-label="Main navigation">
        {customer && role === 'customer' && <>
          <Link to="/book">Book a parcel</Link>
          <Link to="/my-parcels">My parcels</Link>
        </>}
        {customer && role === 'agent' && <Link to="/agent">Agent panel</Link>}
        {customer && role === 'admin' && <Link to="/admin">Admin panel</Link>}
        {customer && <button className="link-button" onClick={logout}>Log out</button>}
        {!customer && <>
          <Link to="/">Log in</Link>
        </>}
      </nav>
    </header>
  )
}

export default NavBar
