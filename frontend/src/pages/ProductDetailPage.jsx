import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './ProductDetailPage.css'

function ProductDetailPage({ token }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/products/${id}`)
      setProduct(response.data)
      setError(null)
    } catch (err) {
      setError('Produk tidak ditemukan')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    if (!token) {
      alert('Anda harus login untuk mengedit produk')
      navigate('/login')
      return
    }
    navigate(`/manage?edit=${id}`)
  }

  const handleDelete = async () => {
    if (!token) {
      alert('Anda harus login untuk menghapus produk')
      navigate('/login')
      return
    }

    if (window.confirm('Yakin ingin menghapus produk ini?')) {
      try {
        await axios.delete(`${API_URL}/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        alert('Produk berhasil dihapus')
        navigate('/')
      } catch (err) {
        alert('Gagal menghapus produk')
      }
    }
  }

  if (loading) return <div className="container loading"></div>
  if (error) return <div className="container alert alert-danger">{error}</div>
  if (!product) return <div className="container alert alert-danger">Produk tidak ditemukan</div>

  return (
    <div className="container product-detail-page">
      <button onClick={() => navigate('/')} className="back-btn">← Kembali</button>
      
      <div className="product-detail">
        <div className="product-image-section">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="no-image">Tidak ada foto produk</div>
          )}
        </div>

        <div className="product-info-section">
          {product.category && (
            <span className="product-category-badge">{product.category}</span>
          )}
          
          <h1 className="mt-2">{product.name}</h1>
          
          <div className="product-meta-details">
            {product.size && <div><strong>Ukuran:</strong> {product.size}</div>}
            {product.color && <div><strong>Warna:</strong> {product.color}</div>}
          </div>

          <div className="product-description mt-3">
            <h3>Deskripsi</h3>
            <p>{product.description || 'Tidak ada deskripsi'}</p>
          </div>

          <div className="product-pricing mt-3">
            <p className="price">Rp {product.price.toLocaleString('id-ID')}</p>
            <p className={product.stock > 0 ? 'stock in-stock' : 'stock out-stock'}>
              {product.stock > 0 ? `${product.stock} stok tersedia` : 'Produk habis'}
            </p>
          </div>

          <div className="product-actions mt-4">
            {token && (
              <>
                <button onClick={handleEdit} className="btn btn-primary">
                  ✏️ Edit Produk
                </button>
                <button onClick={handleDelete} className="btn btn-danger">
                  🗑️ Hapus Produk
                </button>
              </>
            )}
            {!token && (
              <p className="text-muted">Login untuk mengelola produk ini</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
