import React from "react";

const FinancialOverview = ({ summary }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const cards = [
    {
      title: "Total Revenue",
      amount: summary?.totalRevenue,
      icon: "💰",
      className: "revenue-card",
    },
    {
      title: "Total Expenses",
      amount: summary?.totalExpenses,
      icon: "💸",
      className: "expense-card",
    },
    {
      title: "Net Profit / Loss",
      amount: summary?.netProfit,
      icon: "📈",
      className: "profit-card",
    },
    {
      title: "Total Events",
      amount: summary?.totalEvents ?? 0,
      icon: "🎫",
      className: "events-card",
      isCount: true,
    },
  ];

  return (
    <div className="finance-overview">
      {cards.map((card, index) => (
        <div className={`finance-stat-card ${card.className}`} key={index}>
          <div className="finance-card-top">
            <div className="finance-card-icon">{card.icon}</div>

            <span className="finance-card-title">{card.title}</span>
          </div>

          <h2 className="finance-card-value">
            {card.isCount ? card.amount : formatCurrency(card.amount)}
          </h2>

          {card.title === "Net Profit / Loss" && (
            <span className="finance-card-subtitle">
              {Number(summary?.netProfit || 0) >= 0 ?
                "Overall profit"
              : "Overall loss"}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

export default FinancialOverview;
