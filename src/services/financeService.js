import api from "../api/axiosConfig";

// ========================================
// FINANCIAL DASHBOARD APIs
// ========================================

// Get overall financial dashboard
export const getFinancialSummary = async () => {
  const response = await api.get("/finance/summary");
  return response.data;
};

// Get monthly revenue, expenses and profit
export const getMonthlyFinancialSummary = async () => {
  const response = await api.get("/finance/monthly-summary");
  return response.data;
};

// Get overall expense category summary
export const getExpenseCategorySummary = async () => {
  const response = await api.get("/finance/expense-categories");
  return response.data;
};

// ========================================
// EVENT EXPENSE APIs
// ========================================

// Get expenses for a particular event
export const getEventExpenses = async (eventId) => {
  const response = await api.get(`/finance/events/${eventId}/expenses`);
  return response.data;
};

// Add an expense
export const addEventExpense = async (eventId, expenseData) => {
  const response = await api.post(
    `/finance/events/${eventId}/expenses`,
    expenseData,
  );
  return response.data;
};

// Update an expense
export const updateEventExpense = async (expenseId, expenseData) => {
  const response = await api.put(`/finance/expenses/${expenseId}`, expenseData);
  return response.data;
};

// Delete an expense
export const deleteEventExpense = async (expenseId) => {
  const response = await api.delete(`/finance/expenses/${expenseId}`);
  return response.data;
};

// Get expense category summary for a particular event
export const getEventExpenseCategorySummary = async (eventId) => {
  const response = await api.get(
    `/finance/events/${eventId}/expense-categories`,
  );
  return response.data;
};
