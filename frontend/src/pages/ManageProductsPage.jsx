import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import './ManageProductsPage.css'

function ManageProductsPage({ token, user }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')

  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image_url: '',
    category: 'T-shirt',
    size: '',
    color: '',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const categories = ['T-shirt', 'Pants', 'Dress', 'Jackets', 'Accessories']

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    fetchUserProducts()
  }, [token, navigate])

  useEffect(() => {
    if (editId) {
      const product = products.find(p => p.id === parseInt(editId))
      if (product) {
        setFormData({
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          image_url: product.image_url,
          category: product.category,
          size: product.size,
          color: product.color,
        })
      }
    } else {
      resetForm()
    }
  }, [editId, products])

  const fetchUserProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      // Filter products by user
      const userProducts = response.data.filter(p => p.user_id === user?.id)
      setProducts(userProducts)
    } catch (err) {
      console.error('Gagal memuat produk:', err)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'stock' ? parseInt(value) || '' : value
    }))
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      image_url: '',
      category: 'T-shirt',
      size: '',
      color: '',
    })
  }

  const showMessage = (msg, type = 'success') => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(null), 3000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.price || !formData.stock) {
      showMessage('Nama, harga, dan stok harus diisi', 'danger')
      return
    }

    try {
      setLoading(true)
      
      if (editId) {
        // Update
        await axios.put(`${API_URL}/products/${editId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        showMessage('Produk berhasil diperbarui')
        navigate(`/product/${editId}`)
      } else {
        // Create
        const response = await axios.post(`${API_URL}/products`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        showMessage('Produk berhasil ditambahkan')
        resetForm()
        fetchUserProducts()
        setTimeout(() => navigate(`/product/${response.data.product.id}`), 1000)
      }
    } catch (err) {
      showMessage(err.response?.data?.error || 'Gagal menyimpan produk', 'danger')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Yakin ingin menghapus produk ini?')) return

    try {
      await axios.delete(`${API_URL}/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      showMessage('Produk berhasil dihapus')
      fetchUserProducts()
    } catch (err) {
      showMessage('Gagal menghapus produk', 'danger')
    }
  }

  return (
    <div className="container manage-products-page">
      {message && (
        <div className={`alert alert-${messageType}`}>
          {message}
        </div>
      )}

      <div className="manage-grid">
        <section className="form-section">
          <h2>{editId ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
          
          <form onSubmit={handleSubmit} className="product-form">
            <div className="form-group">
              <label>Nama Produk *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Deskripsi</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
              ></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Harga (Rp) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stok *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>URL Gambar</label>
              <input
                type="url"
                name="image_url"
                value={formData.image_url}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Kategori</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Ukuran</label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleInputChange}
                  placeholder="XS, S, M, L, XL, etc"
                />
              </div>

              <div className="form-group">
                <label>Warna</label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  placeholder="Hitam, Putih, Merah, etc"
                />
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Sedang Menyimpan...' : (editId ? 'Update Produk' : 'Tambah Produk')}
              </button>
              {editId && (
                <button 
                  type="button"
                  onClick={() => {
                    navigate('/manage')
                    resetForm()
                  }}
                  className="btn btn-secondary"
                >
                  Buat Baru
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="products-list-section">
          <h2>Produk Saya ({products.length})</h2>
          
          {products.length === 0 ? (
            <p className="empty-message">Anda belum menambahkan produk</p>
          ) : (
            <div className="products-list">
              {products.map(product => (
                <div key={product.id} className="product-list-item">
                  {product.image_url && (
                    <img src={product.image_url} alt={product.name} className="product-thumb" />
                  )}
                  
                  <div className="product-list-info">
                    <h4>{product.name}</h4>
                    <p className="price">Rp {product.price.toLocaleString('id-ID')}</p>
                    <p className="meta">
                      <span>Stok: {product.stock}</span>
                      {product.category && <span>Kategori: {product.category}</span>}
                    </p>
                  </div>

                  <div className="product-list-actions">
                    <button
                      onClick={() => navigate(`?edit=${product.id}`)}
                      className="btn btn-primary btn-small"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="btn btn-danger btn-small"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ManageProductsPage
