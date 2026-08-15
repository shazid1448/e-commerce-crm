// src/pages/Products.jsx
import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from backend whenever search or category changes
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");
        const params = {};
        if (search) params.search = search;
        if (category !== "All") params.category = category;

        const res = await getProducts(params);
        setProducts(res.data.products);
      } catch (err) {
        setError("Could not load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    // Debounce search slightly so we don't fire a request on every keystroke
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  // Client-side price filter using array filter()
  const visibleProducts = maxPrice
    ? products.filter((p) => parseFloat(p.price) <= parseFloat(maxPrice))
    : products;

  // Build category list dynamically from products using map + Set
  const categories = ["All", ...new Set(products.map((p) => p.category))];

  function handleSearchChange(e) {
    setSearch(e.target.value);
  }

  function handleCategoryChange(e) {
    setCategory(e.target.value);
  }

  function handlePriceChange(e) {
    setMaxPrice(e.target.value);
  }

  return (
    <div className="page-container">
      <h1>Product Catalog</h1>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={handleSearchChange}
          className="search-input"
        />

        <select value={category} onChange={handleCategoryChange}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={handlePriceChange}
          min="0"
          className="price-input"
        />
      </div>

      {loading && <Loading message="Loading products..." />}
      <ErrorMessage message={error} />

      {!loading && !error && visibleProducts.length === 0 && (
        <EmptyState message="No products found." icon="🔍" />
      )}

      {!loading && !error && visibleProducts.length > 0 && (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;
