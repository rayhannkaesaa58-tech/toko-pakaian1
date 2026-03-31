import ProductCard from './ProductCard'
import './ProductGrid.css'

function ProductGrid({ products, onProductClick }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>Tidak ada produk yang ditemukan</p>
      </div>
    )
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={() => onProductClick(product.id)}
        />
      ))}
    </div>
  )
}

export default ProductGrid
