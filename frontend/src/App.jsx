import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ManageProducts from './pages/ManageProducts'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return (
    <CartProvider>
      <BrowserRouter>
        <Navbar user={user} onLogout={handleLogout} />
        <main className="container" style={{ marginTop: '2rem' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setUser={setUser} setToken={setToken} />} />
            <Route path="/register" element={<Register setUser={setUser} setToken={setToken} />} />
            <Route 
              path="/manage" 
              element={token ? <ManageProducts token={token} /> : <Navigate to="/login" />} 
            />
            <Route
              path="/checkout"
              element={token ? <Checkout /> : <Navigate to="/login" />}
            />
            <Route path="/order-success" element={<OrderSuccess />} />
          </Routes>
        </main>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
