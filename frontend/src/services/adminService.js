// src/services/adminService.js
import api from "./api";

export const getAllCustomers = (params) => api.get("/admin/customers", { params });
export const getCustomerById = (id) => api.get(`/admin/customers/${id}`);
export const getAnalytics = () => api.get("/admin/analytics");
