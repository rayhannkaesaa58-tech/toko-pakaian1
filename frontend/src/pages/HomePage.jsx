import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import ProductGrid from '../components/ProductGrid'
import './HomePage.css'

function HomePage({ token }) {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const navigate = useNavigate()

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const categories = [
    { id: 'all', label: 'Semua Produk' },
    { id: 'T-shirt', label: 'Kaos' },
    { id: 'Pants', label: 'Celana' },
    { id: 'Dress', label: 'Gaun' },
    { id: 'Jackets', label: 'Jaket' },
    { id: 'Accessories', label: 'Aksesoris' },
  ]

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredProducts(products)
    } else {
      setFilteredProducts(products.filter(p => p.category === selectedCategory))
    }
  }, [selectedCategory, products])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/products`)
      setProducts(response.data)
      setError(null)
    } catch (err) {
      setError('Gagal memuat produk')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`)
  }

  return (
    <div className="container home-page">
      <section className="hero">
        <h1>Toko Pakaian</h1>
        <p>Koleksi pakaian berkualitas untuk setiap gaya Anda</p>
      </section>

      <section className="filter-section">
        <h2>Kategori</h2>
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category.id}
              className={`filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </section>

      <section className="products-section">
        <h2>
          {selectedCategory === 'all' 
            ? `${products.length} Produk` 
            : categories.find(c => c.id === selectedCategory)?.label
          }
        </h2>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        {loading ? (
          <div className="loading"></div>
        ) : (
          <ProductGrid 
            products={filteredProducts}
            onProductClick={handleProductClick}
          />
        )}
      </section>
    </div>
  )
}

export default HomePage
