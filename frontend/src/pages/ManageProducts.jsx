import { useState, useEffect } from 'react'
import axios from 'axios'

function ManageProducts({ token }) {
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: ''
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`)
      setProducts(response.data)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/products`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setFormData({ name: '', description: '', price: '', stock: '', category: '' })
      fetchProducts()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchProducts()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1>Manage Products</h1>
      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '0.5rem' }}>
        <input type="text" name="name" placeholder="Product Name" value={formData.name} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="number" name="stock" placeholder="Stock" value={formData.stock} onChange={handleChange} required style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <input type="text" name="category" placeholder="Category" value={formData.category} onChange={handleChange} style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }} />
        <button type="submit" className="btn-primary">Add Product</button>
      </form>

      <h2>My Products</h2>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {products.map(product => (
          <div key={product.id} style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <p><strong>Rp {product.price.toLocaleString()}</strong> | Stock: {product.stock} | {product.category}</p>
            </div>
            <button className="btn-danger" onClick={() => handleDelete(product.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManageProducts
