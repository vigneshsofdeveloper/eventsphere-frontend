import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import "./OrganizerEventBookings.css";

function OrganizerEventBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // FETCH ORGANIZER BOOKINGS
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/organizer");

      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to fetch organizer bookings:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load event bookings. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // FORMAT CURRENCY
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // DASHBOARD STATISTICS
  const statistics = useMemo(() => {
    const confirmed = bookings.filter(
      (booking) => booking.status === "CONFIRMED",
    );

    const pending = bookings.filter((booking) => booking.status === "PENDING");

    const cancelled = bookings.filter(
      (booking) => booking.status === "CANCELLED",
    );

    return {
      total: bookings.length,
      confirmed: confirmed.length,
      pending: pending.length,
      cancelled: cancelled.length,
      ticketsSold: confirmed.reduce(
        (total, booking) => total + Number(booking.quantity || 0),
        0,
      ),
      revenue: confirmed.reduce(
        (total, booking) => total + Number(booking.totalAmount || 0),
        0,
      ),
    };
  }, [bookings]);

  // SEARCH AND STATUS FILTER
  const filteredBookings = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !searchText ||
        String(booking.id || "")
          .toLowerCase()
          .includes(searchText) ||
        String(booking.eventId || "")
          .toLowerCase()
          .includes(searchText) ||
        String(booking.eventTitle || "")
          .toLowerCase()
          .includes(searchText) ||
        String(booking.customerEmail || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const getStatusClass = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "confirmed";

      case "PENDING":
        return "pending";

      case "CANCELLED":
        return "cancelled";

      default:
        return "unknown";
    }
  };

  return (
    <div className="organizer-bookings-page">
      {/* HEADER */}
      <div className="organizer-bookings-header">
        <div>
          <span className="organizer-bookings-eyebrow">
            ORGANIZER WORKSPACE
          </span>

          <h1>Event Bookings</h1>

          <p>
            Track customer bookings and monitor ticket sales across your events.
          </p>
        </div>

        <button
          className="organizer-bookings-refresh"
          onClick={fetchBookings}
          disabled={loading}
        >
          ↻ {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="organizer-bookings-error">
          {error}
          <button onClick={fetchBookings}>Try again</button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="organizer-bookings-stats">
        <div className="organizer-booking-stat">
          <span className="stat-icon purple">▣</span>
          <div>
            <p>Total Bookings</p>
            <h2>{statistics.total}</h2>
          </div>
        </div>

        <div className="organizer-booking-stat">
          <span className="stat-icon green">✓</span>
          <div>
            <p>Confirmed</p>
            <h2>{statistics.confirmed}</h2>
          </div>
        </div>

        <div className="organizer-booking-stat">
          <span className="stat-icon orange">◷</span>
          <div>
            <p>Pending</p>
            <h2>{statistics.pending}</h2>
          </div>
        </div>

        <div className="organizer-booking-stat">
          <span className="stat-icon cyan">🎟</span>
          <div>
            <p>Tickets Sold</p>
            <h2>{statistics.ticketsSold}</h2>
          </div>
        </div>

        <div className="organizer-booking-stat revenue-stat">
          <span className="stat-icon green">₹</span>
          <div>
            <p>Confirmed Revenue</p>
            <h2>{formatCurrency(statistics.revenue)}</h2>
          </div>
        </div>
      </div>

      {/* BOOKING TABLE */}
      <div className="organizer-bookings-panel">
        <div className="organizer-bookings-panel-header">
          <div>
            <h2>Customer Bookings</h2>
            <p>{filteredBookings.length} booking(s) found</p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="organizer-bookings-filters">
          <input
            type="text"
            placeholder="Search booking, event or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* TABLE */}
        {loading ?
          <div className="organizer-bookings-state">
            <div className="organizer-bookings-spinner" />
            <p>Loading bookings...</p>
          </div>
        : filteredBookings.length === 0 ?
          <div className="organizer-bookings-state">
            <span>🎟</span>
            <h3>No bookings found</h3>
            <p>
              {bookings.length === 0 ?
                "Bookings for your events will appear here."
              : "Try changing your search or status filter."}
            </p>
          </div>
        : <div className="organizer-bookings-table-wrapper">
            <table className="organizer-bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Event</th>
                  <th>Customer</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Booking Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>

                    <td>
                      <div className="organizer-event-cell">
                        <strong>{booking.eventTitle}</strong>
                        <small>Event #{booking.eventId}</small>
                      </div>
                    </td>

                    <td>{booking.customerEmail}</td>

                    <td>{booking.quantity}</td>

                    <td className="booking-amount">
                      {formatCurrency(booking.totalAmount)}
                    </td>

                    <td>
                      <span
                        className={`booking-status ${getStatusClass(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td>{formatDate(booking.bookingDate)}</td>

                    <td>
                      <button
                        className="booking-view-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>

      {/* BOOKING DETAILS MODAL */}
      {selectedBooking && (
        <div
          className="organizer-booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="organizer-booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="organizer-booking-modal-header">
              <div>
                <span>BOOKING DETAILS</span>
                <h2>Booking #{selectedBooking.id}</h2>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="organizer-booking-details">
              <div>
                <span>Event</span>
                <strong>{selectedBooking.eventTitle}</strong>
              </div>

              <div>
                <span>Event ID</span>
                <strong>{selectedBooking.eventId}</strong>
              </div>

              <div>
                <span>Customer Email</span>
                <strong>{selectedBooking.customerEmail}</strong>
              </div>

              <div>
                <span>Ticket Quantity</span>
                <strong>{selectedBooking.quantity}</strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>{formatCurrency(selectedBooking.totalAmount)}</strong>
              </div>

              <div>
                <span>Booking Status</span>
                <strong>
                  <span
                    className={`booking-status ${getStatusClass(
                      selectedBooking.status,
                    )}`}
                  >
                    {selectedBooking.status}
                  </span>
                </strong>
              </div>

              <div>
                <span>Booking Date</span>
                <strong>{formatDate(selectedBooking.bookingDate)}</strong>
              </div>
            </div>

            <button
              className="organizer-booking-modal-close"
              onClick={() => setSelectedBooking(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrganizerEventBookings;
