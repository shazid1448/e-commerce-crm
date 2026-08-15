// src/components/ProductCard.jsx
import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";

function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const [added, setAdded] = useState(false);

  // Event handler example: onClick for Add to Cart
  function handleAddToCart() {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock < 5;

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-image-link">
        <img
          src={product.image_url || "https://via.placeholder.com/300x200?text=No+Image"}
          alt={product.name}
          className="product-card-image"
        />
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <Link to={`/products/${product.id}`}>
          <h3 className="product-card-title">{product.name}</h3>
        </Link>
        <p className="product-card-price">${parseFloat(product.price).toFixed(2)}</p>

        {isOutOfStock ? (
          <span className="stock-badge stock-out">Out of stock</span>
        ) : isLowStock ? (
          <span className="stock-badge stock-low">Only {product.stock} left</span>
        ) : (
          <span className="stock-badge stock-ok">In stock</span>
        )}

        <button
          className={`btn btn-primary btn-block ${added ? "btn-success" : ""}`}
          onClick={handleAddToCart}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? "Out of Stock" : added ? "Added ✓" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
