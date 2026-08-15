// src/pages/ProductDetails.jsx
import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "../services/productService";
import { CartContext } from "../context/CartContext";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const res = await getProductById(id);
        setProduct(res.data.product);
      } catch (err) {
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  function handleAddToCart() {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  function handleQuantityChange(e) {
    const value = Number(e.target.value);
    if (value >= 1 && value <= product.stock) {
      setQuantity(value);
    }
  }

  if (loading) return <Loading message="Loading product..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!product) return null;

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="page-container">
      <button className="btn btn-outline back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="product-details">
        <img
          src={product.image_url || "https://via.placeholder.com/500x400?text=No+Image"}
          alt={product.name}
          className="product-details-image"
        />

        <div className="product-details-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-details-price">${parseFloat(product.price).toFixed(2)}</p>
          <p className="product-details-description">{product.description}</p>

          <p className="product-details-stock">
            {isOutOfStock ? (
              <span className="stock-badge stock-out">Out of stock</span>
            ) : (
              <span className="stock-badge stock-ok">{product.stock} available</span>
            )}
          </p>

          {!isOutOfStock && (
            <div className="quantity-selector">
              <label>Quantity:</label>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={handleQuantityChange}
              />
            </div>
          )}

          <button
            className={`btn btn-primary btn-large ${added ? "btn-success" : ""}`}
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? "Out of Stock" : added ? "Added to Cart ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
