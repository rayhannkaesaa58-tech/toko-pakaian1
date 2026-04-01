import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import '../App.css'

function Navbar({ user, onLogout }) {
  const navigate = useNavigate()
  const { getTotalItems } = useCart()

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          👕 Toko Pakaian
        </Link>
        <ul className="navbar-menu">
          <Link to="/checkout" className="nav-link cart-link">
            🛒 Keranjang ({getTotalItems()})
          </Link>
          {user ? (
            <div className="user-menu">
              <span>Hi, {user.username}</span>
              <Link to="/manage" className="nav-link">Manage Products</Link>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          )}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
