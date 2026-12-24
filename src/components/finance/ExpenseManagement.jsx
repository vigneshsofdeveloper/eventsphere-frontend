import React, { useEffect, useState } from "react";
import "./finance.css";
import {
  getEventExpenses,
  addEventExpense,
  updateEventExpense,
  deleteEventExpense,
} from "../../services/financeService";

const ExpenseManagement = ({ events = [], onExpenseChanged }) => {
  const [selectedEventId, setSelectedEventId] = useState("");
  const [expenses, setExpenses] = useState([]);

  const [formData, setFormData] = useState({
    category: "VENUE",
    description: "",
    amount: "",
    expenseDate: new Date().toISOString().split("T")[0],
  });

  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(String(events[0].eventId));
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    if (selectedEventId) {
      fetchExpenses();
    } else {
      setExpenses([]);
    }
  }, [selectedEventId]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEventExpenses(selectedEventId);

      setExpenses(response || []);
    } catch (err) {
      console.error("Expense loading error:", err);
      setError(err.response?.data?.message || "Unable to load event expenses.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      category: "VENUE",
      description: "",
      amount: "",
      expenseDate: new Date().toISOString().split("T")[0],
    });

    setEditingExpenseId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEventId) {
      setError("Please select an event.");
      return;
    }

    if (!formData.description.trim() || Number(formData.amount) <= 0) {
      setError("Enter a description and a valid expense amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const expenseData = {
        category: formData.category,
        description: formData.description.trim(),
        amount: Number(formData.amount),
        expenseDate: formData.expenseDate,
      };

      if (editingExpenseId) {
        await updateEventExpense(editingExpenseId, expenseData);
      } else {
        await addEventExpense(selectedEventId, expenseData);
      }

      resetForm();

      await fetchExpenses();

      if (onExpenseChanged) {
        await onExpenseChanged();
      }
    } catch (err) {
      console.error("Expense save error:", err);
      setError(err.response?.data?.message || "Unable to save the expense.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingExpenseId(expense.id);

    setFormData({
      category: expense.category,
      description: expense.description || "",
      amount: expense.amount,
      expenseDate: expense.expenseDate,
    });

    setError("");
  };

  const handleDelete = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteEventExpense(expenseId);

      await fetchExpenses();

      if (onExpenseChanged) {
        await onExpenseChanged();
      }
    } catch (err) {
      console.error("Expense delete error:", err);
      setError(err.response?.data?.message || "Unable to delete the expense.");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0,
  );

  return (
    <div className="expense-management">
      <div className="finance-chart-heading">
        <h2>Event Expense Management</h2>
        <p>Record and manage expenses for your events.</p>
      </div>

      {error && <div className="expense-error">{error}</div>}

      {events.length === 0 ?
        <p>No events available for expense management.</p>
      : <>
          <div className="expense-event-selector">
            <label htmlFor="expenseEvent">Select Event</label>

            <select
              id="expenseEvent"
              value={selectedEventId}
              onChange={(e) => {
                resetForm();
                setSelectedEventId(e.target.value);
              }}
            >
              {events.map((event) => (
                <option key={event.eventId} value={event.eventId}>
                  {event.eventTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="expense-form-section">
            <h3>{editingExpenseId ? "Update Expense" : "Add New Expense"}</h3>

            <form onSubmit={handleSubmit}>
              <div className="expense-form-grid">
                <div className="expense-form-group">
                  <label>Expense Category</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="VENUE">Venue</option>
                    <option value="CATERING">Catering</option>
                    <option value="MARKETING">Marketing</option>
                    <option value="DECORATION">Decoration</option>
                    <option value="EQUIPMENT">Equipment</option>
                    <option value="STAFF">Staff</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="expense-form-group">
                  <label>Expense Amount (₹)</label>

                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="expense-form-group">
                  <label>Expense Date</label>

                  <input
                    type="date"
                    name="expenseDate"
                    value={formData.expenseDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="expense-form-group">
                  <label>Description</label>

                  <input
                    type="text"
                    name="description"
                    placeholder="Enter expense description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="expense-form-actions">
                <button type="submit" disabled={saving}>
                  {saving ?
                    "Saving..."
                  : editingExpenseId ?
                    "Update Expense"
                  : "Add Expense"}
                </button>

                {editingExpenseId && (
                  <button
                    type="button"
                    className="expense-cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="expense-list-section">
            <div className="expense-list-heading">
              <h3>Recorded Expenses</h3>

              <div>
                <span>Total Expenses</span>
                <strong>{formatCurrency(totalExpenses)}</strong>
              </div>
            </div>

            {loading ?
              <p>Loading expenses...</p>
            : expenses.length === 0 ?
              <p>No expenses recorded for this event.</p>
            : <div className="finance-table-wrapper">
                <table className="finance-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {expenses.map((expense) => (
                      <tr key={expense.id}>
                        <td>{expense.category}</td>
                        <td>{expense.description}</td>
                        <td>{formatCurrency(expense.amount)}</td>
                        <td>{expense.expenseDate}</td>
                        <td>
                          <div className="expense-action-buttons">
                            <button
                              type="button"
                              onClick={() => handleEdit(expense)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="expense-delete-btn"
                              onClick={() => handleDelete(expense.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            }
          </div>
        </>
      }
    </div>
  );
};

export default ExpenseManagement;
