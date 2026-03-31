import { Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

function Navbar({ user, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          👗 Toko Pakaian
        </Link>
        <ul className="nav-menu">
          <li>
            <Link to="/" className="nav-link">Beranda</Link>
          </li>
          {user ? (
            <>
              <li>
                <Link to="/manage" className="nav-link">Kelola Produk</Link>
              </li>
              <li>
                <span className="nav-user">{user.full_name}</span>
              </li>
              <li>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="nav-link">Login</Link>
              </li>
              <li>
                <Link to="/register" className="btn-primary">Daftar</Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
