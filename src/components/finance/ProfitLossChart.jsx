
import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const ProfitLossChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    ...item,
    monthLabel: new Date(
      Number(item.year),
      Number(item.month) - 1,
      1
    ).toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    }),
  }));

  return (
    <div className="finance-chart-card">
      <div className="finance-chart-header">
        <div>
          <h3>Profit & Loss Trend</h3>
          <p>Monthly net profit or loss</p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="finance-empty-chart">
          No financial data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#34344a" />

            <XAxis
              dataKey="monthLabel"
              stroke="#a1a1aa"
            />

            <YAxis
              stroke="#a1a1aa"
              tickFormatter={formatCurrency}
            />

            <Tooltip
              formatter={(value) => formatCurrency(value)}
              contentStyle={{
                background: "#171727",
                border: "1px solid #34344a",
                borderRadius: "10px",
                color: "#ffffff",
              }}
            />

            <Area
              type="monotone"
              dataKey="netProfit"
              name="Net Profit"
              stroke="#8b5cf6"
              strokeWidth={3}
              fill="url(#profitGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default ProfitLossChart;
