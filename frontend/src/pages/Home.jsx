// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/productService";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFeatured() {
      try {
        setLoading(true);
        const res = await getProducts();
        // Show first 4 products as "featured"
        setFeaturedProducts(res.data.products.slice(0, 4));
      } catch (err) {
        setError("Could not load featured products.");
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to ShopCRM</h1>
          <p>Quality products, fast checkout, and a support team that cares.</p>
          <Link to="/products" className="btn btn-primary btn-large">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Featured Products</h2>

        {loading && <Loading message="Loading featured products..." />}
        <ErrorMessage message={error} />

        {!loading && !error && (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="section features-section">
        <div className="feature-box">
          <h3>🚚 Fast Delivery</h3>
          <p>Get your orders shipped quickly and reliably.</p>
        </div>
        <div className="feature-box">
          <h3>🔒 Secure Checkout</h3>
          <p>Your data and payments are always protected.</p>
        </div>
        <div className="feature-box">
          <h3>💬 24/7 Support</h3>
          <p>Our support team is ready to help with any issue.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
