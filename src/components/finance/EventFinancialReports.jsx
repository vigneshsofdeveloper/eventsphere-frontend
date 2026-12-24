import React from "react";

const EventFinancialReports = ({ events = [] }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (events.length === 0) {
    return (
      <div className="finance-data-section">
        <h2>Event-wise Financial Reports</h2>
        <p>No event financial records available.</p>
      </div>
    );
  }

  return (
    <div className="event-financial-reports">
      <div className="finance-chart-heading">
        <h2>Event-wise Financial Reports</h2>
        <p>Detailed financial performance of your events.</p>
      </div>

      <div className="finance-table-wrapper">
        <table className="finance-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Revenue</th>
              <th>Expenses</th>
              <th>Net Profit / Loss</th>
              <th>Profit Margin</th>
            </tr>
          </thead>

          <tbody>
            {events.map((event) => {
              const profit = Number(event.netProfit || 0);

              return (
                <tr key={event.eventId}>
                  <td className="finance-event-name">
                    <strong>{event.eventTitle}</strong>
                    <span>Event ID: {event.eventId}</span>
                  </td>

                  <td>{formatCurrency(event.totalRevenue)}</td>

                  <td>{formatCurrency(event.totalExpenses)}</td>

                  <td>
                    <span
                      className={
                        profit >= 0 ? "finance-profit" : "finance-loss"
                      }
                    >
                      {formatCurrency(profit)}
                    </span>
                  </td>

                  <td>
                    <span className="finance-margin">
                      {Number(event.profitMargin || 0).toFixed(2)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventFinancialReports;
