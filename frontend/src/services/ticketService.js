// src/services/ticketService.js
import api from "./api";

export const createTicket = (data) => api.post("/tickets", data);
export const getMyTickets = () => api.get("/tickets");

// Admin
export const getAllTickets = () => api.get("/admin/tickets");
export const updateTicket = (id, data) => api.put(`/admin/tickets/${id}`, data);
