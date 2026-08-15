// src/services/orderService.js
import api from "./api";

export const placeOrder = (data) => api.post("/orders", data);
export const getMyOrders = () => api.get("/orders/my-orders");
export const getOrderById = (id) => api.get(`/orders/${id}`);

// Admin
export const getAllOrders = () => api.get("/admin/orders");
export const updateOrderStatus = (id, status) => api.put(`/admin/orders/${id}/status`, { status });
