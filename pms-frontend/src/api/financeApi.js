// src/api/financeApi.js
import axios from "axios";  // ✅ Make sure this is here

const API_BASE = "http://localhost:5000/api/financial"; // add /financial


// Payments
export const getPayments = () => axios.get(`${API_BASE}/payments`);
export const addPayment = (data) => axios.post(`${API_BASE}/payments`, data);
export const updatePayment = (id, data) => axios.put(`${API_BASE}/payments/${id}`, data);
export const deletePayment = (id) => axios.delete(`${API_BASE}/payments/${id}`);

// Expenses
export const getExpenses = () => axios.get(`${API_BASE}/expenses`);
export const addExpense = (data) => axios.post(`${API_BASE}/expenses`, data);
export const updateExpense = (id, data) => axios.put(`${API_BASE}/expenses/${id}`, data);
export const deleteExpense = (id) => axios.delete(`${API_BASE}/expenses/${id}`);

// Projects
export const getProjects = () => axios.get(`${API_BASE}/projects`);
export const getProjectActivities = (id) => axios.get(`${API_BASE}/projects/${id}/activities`);
