import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const handleAddToCart = () => {
    addToCart(product)
    alert('Produk ditambahkan ke keranjang!')
  }

  const handleViewDetail = () => {
    navigate(`/product/${product.id}`)
  }

  return (
    <div className="product-card">
      <div className="product-image">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <div className="no-image">No Image</div>
        )}
      </div>

      <div className="product-content">
        <h4 className="product-name">{product.name}</h4>
        
        {product.description && (
          <p className="product-description">
            {product.description.substring(0, 100)}...
          </p>
        )}

        {product.category && (
          <div className="product-category">{product.category}</div>
        )}

        <div className="product-footer">
          <div className="product-price">
            Rp{product.price.toLocaleString('id-ID')}
          </div>
          <div className="product-stock">
            {product.stock > 0 ? (
              <span className="in-stock">Stok: {product.stock}</span>
            ) : (
              <span className="out-stock">Habis</span>
            )}
          </div>
        </div>

        <div className="product-actions">
          <button
            onClick={handleAddToCart}
            className="btn-add-cart"
            disabled={product.stock === 0}
          >
            🛒 Keranjang
          </button>
          <button onClick={handleViewDetail} className="btn-detail">
            Detail
          </button>
        </div>
      </div>
    </div>
  )
}
