import React from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#22c55e",
  "#3b82f6",
  "#f97316",
  "#a78bfa",
];

const ExpenseCategoryChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    name: item.category,
    amount: Number(item.totalAmount || 0),
    count: Number(item.expenseCount || 0),
  }));

  const formatCurrency = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      const item = payload[0].payload;

      return (
        <div className="finance-chart-tooltip">
          <strong>{item.name}</strong>
          <p>Total: {formatCurrency(item.amount)}</p>
          <p>Expenses: {item.count}</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="finance-chart-container">
      <div className="finance-chart-heading">
        <h2>Expense Category Distribution</h2>
        <p>Understand where event money is being spent.</p>
      </div>

      {chartData.length === 0 ?
        <div className="finance-chart-empty">
          No expense category data available yet.
        </div>
      : <div className="finance-doughnut-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="amount"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="78%"
                paddingAngle={3}
                stroke="none"
                animationDuration={1000}
              >
                {chartData.map((item, index) => (
                  <Cell
                    key={`${item.name}-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip content={<CustomTooltip />} />

              <Legend verticalAlign="bottom" align="center" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      }
    </div>
  );
};

export default ExpenseCategoryChart;
