import React from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const RevenueExpenseChart = ({ data = [] }) => {
  const formatMonth = (year, month) => {
    return new Date(year, month - 1).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  const chartData = data.map((item) => ({
    month: formatMonth(item.year, item.month),
    revenue: Number(item.totalRevenue || 0),
    expenses: Number(item.totalExpenses || 0),
  }));

  const formatCurrency = (value) => {
    return `₹${Number(value).toLocaleString("en-IN")}`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="finance-chart-tooltip">
          <strong>{label}</strong>

          {payload.map((item) => (
            <p key={item.dataKey}>
              <span>{item.name}: </span>
              <strong>{formatCurrency(item.value)}</strong>
            </p>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="finance-chart-container">
      <div className="finance-chart-heading">
        <div>
          <h2>Revenue vs Expenses</h2>
          <p>Monthly financial performance</p>
        </div>
      </div>

      {chartData.length === 0 ?
        <div className="finance-chart-empty">
          No monthly financial data available yet.
        </div>
      : <div className="finance-chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 20,
                right: 15,
                left: 10,
                bottom: 10,
              }}
              barGap={8}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.15)"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                stroke="#94a3b8"
                tickFormatter={formatCurrency}
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={85}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  fill: "rgba(139, 92, 246, 0.08)",
                }}
              />

              <Legend verticalAlign="top" align="right" />

              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#8b5cf6"
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
                animationDuration={1000}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#06b6d4"
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
                animationDuration={1000}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    </div>
  );
};

export default RevenueExpenseChart;
