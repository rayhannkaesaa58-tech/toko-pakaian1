import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './ProductDetail.css'

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/products/${id}`
      )
      setProduct(response.data)
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Yakin ingin menghapus produk ini?')) {
      try {
        const token = localStorage.getItem('token')
        await axios.delete(
          `${import.meta.env.VITE_API_URL}/products/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        navigate('/')
      } catch (error) {
        alert('Gagal menghapus produk')
      }
    }
  }

  if (loading) return <div>Loading...</div>
  if (!product) return <div>Produk tidak ditemukan</div>

  return (
    <div className="product-detail-container">
      <button onClick={() => navigate('/')} className="back-btn">← Kembali</button>
      
      <div className="product-detail">
        <div className="product-image">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="no-image">No Image</div>
          )}
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="description">{product.description}</p>
          <p className="price">Rp {product.price.toLocaleString('id-ID')}</p>
          <p className="stock">Stock: {product.stock}</p>
          
          {localStorage.getItem('token') && (
            <div className="actions">
              <button className="btn-primary">Edit</button>
              <button className="btn-danger" onClick={handleDelete}>Hapus</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
