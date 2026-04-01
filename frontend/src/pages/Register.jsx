import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function Register({ setUser, setToken }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    full_name: ''
  })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, formData)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      setToken(response.data.token)
      setUser(response.data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Register gagal')
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem' }}>
      <h1>Register</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="text" name="username" placeholder="Username" value={formData.username} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="text" name="full_name" placeholder="Full Name" value={formData.full_name} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <button type="submit" className="btn-primary" style={{ width: '100%' }}>Register</button>
      </form>
    </div>
  )
}

export default Register
