// src/pages/admin/AdminProducts.jsx
import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../../services/productService";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const emptyForm = { name: "", description: "", price: "", category: "", image_url: "", stock: "" };
const LOW_STOCK_THRESHOLD = 5;

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function fetchProducts() {
    try {
      setLoading(true);
      const res = await getProducts();
      setProducts(res.data.products);
    } catch (err) {
      setError("Could not load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category,
      image_url: product.image_url || "",
      stock: product.stock,
    });
    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setFormData(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const { name, price, category, stock } = formData;
    if (!name || !price || !category || stock === "") {
      setFormError("Name, price, category, and stock are required.");
      return;
    }

    try {
      setSaving(true);
      if (editingId) {
        await updateProduct(editingId, formData);
      } else {
        await createProduct(formData);
      }
      closeForm();
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      setError("Failed to delete product.");
      setDeleteTarget(null);
    }
  }

  if (loading) return <Loading message="Loading products..." />;

  return (
    <div>
      <div className="admin-page-header">
        <h1>Inventory Management</h1>
        <button className="btn btn-primary" onClick={openAddForm}>
          + Add Product
        </button>
      </div>

      <ErrorMessage message={error} />

      {products.length === 0 ? (
        <EmptyState message="No products found." icon="📦" />
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <img
                      src={product.image_url || "https://via.placeholder.com/50"}
                      alt={product.name}
                      className="admin-table-image"
                    />
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${parseFloat(product.price).toFixed(2)}</td>
                  <td>
                    {product.stock}
                    {product.stock < LOW_STOCK_THRESHOLD && (
                      <span className="low-stock-tag"> Low Stock</span>
                    )}
                  </td>
                  <td className="admin-table-actions">
                    <button className="btn btn-outline btn-small" onClick={() => openEditForm(product)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-small" onClick={() => setDeleteTarget(product)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Product Modal Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingId ? "Edit Product" : "Add Product"}</h3>
            <form onSubmit={handleSubmit}>
              <ErrorMessage message={formError} />

              <label>Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />

              <label>Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange}></textarea>

              <label>Price</label>
              <input type="number" name="price" step="0.01" min="0" value={formData.price} onChange={handleChange} required />

              <label>Category</label>
              <input type="text" name="category" value={formData.category} onChange={handleChange} required />

              <label>Image URL</label>
              <input type="text" name="image_url" value={formData.image_url} onChange={handleChange} />

              <label>Stock Quantity</label>
              <input type="number" name="stock" min="0" value={formData.stock} onChange={handleChange} required />

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Delete Product</h3>
            <p>
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
