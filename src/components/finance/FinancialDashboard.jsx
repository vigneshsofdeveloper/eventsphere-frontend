import React, { useEffect, useState } from "react";

import EventFinancialReports from "./EventFinancialReports";
import ExpenseManagement from "./ExpenseManagement";
import RevenueExpenseChart from "./RevenueExpenseChart";
import ProfitLossChart from "./ProfitLossChart";
import ExpenseCategoryChart from "./ExpenseCategoryChart";
import FinancialOverview from "./FinancialOverview";

import {
  getFinancialSummary,
  getMonthlyFinancialSummary,
  getExpenseCategorySummary,
} from "../../services/financeService";

import "./finance.css";

const FinancialDashboard = () => {
  const [financialSummary, setFinancialSummary] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [categorySummary, setCategorySummary] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [summary, monthly, categories] = await Promise.all([
        getFinancialSummary(),
        getMonthlyFinancialSummary(),
        getExpenseCategorySummary(),
      ]);

      setFinancialSummary(summary);
      setMonthlySummary(monthly);
      setCategorySummary(categories);
    } catch (err) {
      console.error("Financial dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load financial information. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="finance-loading">Loading financial information...</div>
    );
  }

  if (error) {
    return (
      <div className="finance-error">
        <p>{error}</p>

        <button onClick={fetchFinancialData}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="financial-dashboard">
      {/* Financial Header */}
      <div className="finance-header">
        <div>
          <h1>Financial Management</h1>
          <p>Track event revenue, expenses and profitability.</p>
        </div>

        <button className="finance-refresh-btn" onClick={fetchFinancialData}>
          Refresh Data
        </button>
      </div>

      {/* Financial Overview Cards */}
      <FinancialOverview summary={financialSummary} />

      {/* Revenue vs Expenses Chart */}
      <RevenueExpenseChart data={monthlySummary} />

      {/* Profit and Loss Chart */}
      <ProfitLossChart data={monthlySummary} />

      {/* Expense Category Doughnut Chart */}
      <ExpenseCategoryChart data={categorySummary} />

      {/* Event-wise Financial Reports */}
      <EventFinancialReports events={financialSummary?.events || []} />

      {/* Event Expense Management */}
      <ExpenseManagement
        events={financialSummary?.events || []}
        onExpenseChanged={fetchFinancialData}
      />
    </div>
  );
};

export default FinancialDashboard;
