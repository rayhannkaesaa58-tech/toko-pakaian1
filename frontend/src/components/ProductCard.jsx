import './ProductCard.css'

function ProductCard({ product, onClick }) {
  return (
    <div className="product-card" onClick={onClick}>
      <div className="product-image">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <div className="no-image">No Image</div>
        )}
        {product.category && (
          <span className="product-category">{product.category}</span>
        )}
      </div>
      
      <div className="product-content">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        
        <div className="product-meta">
          {product.size && <span className="meta-item">📏 {product.size}</span>}
          {product.color && <span className="meta-item">🎨 {product.color}</span>}
        </div>

        <div className="product-footer">
          <span className="product-price">Rp {product.price.toLocaleString('id-ID')}</span>
          <span className={`product-stock ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
            {product.stock > 0 ? `${product.stock} stok` : 'Habis'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
