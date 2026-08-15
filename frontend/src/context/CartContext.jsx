// src/context/CartContext.jsx
// Provides global shopping cart state using React Context + useState.
// Demonstrates state management, list operations (map/filter/find/reduce),
// and functional state updates.

import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    // Restore cart from localStorage on first load (per-browser convenience only,
    // NOT used as the application's database - orders are always saved to MySQL).
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Add a product to the cart, or increase its quantity if already present
  function addToCart(product, quantity = 1) {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        );
      }

      return [...prevCart, { ...product, quantity: Math.min(quantity, product.stock) }];
    });
  }

  // Remove a product entirely from the cart
  function removeFromCart(productId) {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  }

  // Update the quantity of a specific cart item (used for increase/decrease)
  function updateQuantity(productId, newQuantity) {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id !== productId) return item;
        const clampedQuantity = Math.max(1, Math.min(newQuantity, item.stock));
        return { ...item, quantity: clampedQuantity };
      })
    );
  }

  function clearCart() {
    setCart([]);
  }

  // Derived values using list operations
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
