import { useState, useEffect } from 'react'
import axios from 'axios'
import ProductCard from '../components/ProductCard'
import './Home.css'

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`)
        setProducts(response.data)
      } catch (err) {
        console.error('Error:', err)
        setError('Gagal memuat produk')
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  if (loading) return <div className="loading">Memuat produk...</div>

  if (error) return <div className="error-message">{error}</div>

  return (
    <div className="home-container">
      <div className="hero">
        <h1>Toko Pakaian Terpercaya</h1>
        <p>Koleksi pakaian berkualitas dengan harga terjangkau</p>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>Belum ada produk tersedia</p>
        </div>
      ) : (
        <div className="products-section">
          <h2>Produk Kami</h2>
          <div className="product-grid">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Home
