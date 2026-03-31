import { useState, useEffect } from 'react'
import axios from 'axios'
import './ManageProducts.css'

function ManageProducts() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image_url: '',
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/products`)
      setProducts(response.data)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        `${import.meta.env.VITE_API_URL}/products`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setForm({ name: '', description: '', price: '', stock: '', image_url: '' })
      fetchProducts()
    } catch (error) {
      alert('Gagal menambah produk')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Yakin?')) {
      try {
        const token = localStorage.getItem('token')
        await axios.delete(
          `${import.meta.env.VITE_API_URL}/products/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        fetchProducts()
      } catch (error) {
        alert('Gagal menghapus')
      }
    }
  }

  return (
    <div className="manage-container">
      <h1>Kelola Produk</h1>

      <form className="product-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Nama Produk"
          value={form.name}
          onChange={handleInputChange}
          required
        />
        <textarea
          name="description"
          placeholder="Deskripsi"
          value={form.description}
          onChange={handleInputChange}
        ></textarea>
        <input
          type="number"
          name="price"
          placeholder="Harga"
          value={form.price}
          onChange={handleInputChange}
          required
        />
        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={form.stock}
          onChange={handleInputChange}
          required
        />
        <input
          type="url"
          name="image_url"
          placeholder="URL Gambar"
          value={form.image_url}
          onChange={handleInputChange}
        />
        <button type="submit" className="btn-primary">Tambah Produk</button>
      </form>

      <div className="products-list">
        <h2>Produk Saya</h2>
        {products.map(product => (
          <div key={product.id} className="product-item">
            <h3>{product.name}</h3>
            <p>Rp {product.price}</p>
            <button 
              className="btn-danger"
              onClick={() => handleDelete(product.id)}
            >
              Hapus
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManageProducts
