import { useState, useEffect } from 'react'
import axios from 'axios'
import ProductGrid from '../components/ProductGrid'
import './Home.css'

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/products`)
      setProducts(response.data)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="home-container">
      <section className="hero">
        <h1>Toko Pakaian</h1>
        <p>Koleksi pakaian berkualitas untuk setiap gaya Anda</p>
      </section>

      <section className="products-section">
        <h2>Produk Kami</h2>
        {products.length === 0 ? (
          <p>Tidak ada produk</p>
        ) : (
          <ProductGrid products={products} />
        )}
      </section>
    </div>
  )
}

export default Home
