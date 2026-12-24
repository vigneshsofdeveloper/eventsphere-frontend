import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import "./AdminBookingManagement.css";

function AdminBookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/bookings");

      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load bookings. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        String(booking.id ?? "").includes(searchValue) ||
        String(booking.eventId ?? "").includes(searchValue) ||
        (booking.eventTitle || "").toLowerCase().includes(searchValue) ||
        (booking.customerEmail || "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        booking.status?.toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const statistics = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status?.toUpperCase() === "PENDING")
        .length,
      confirmed: bookings.filter((b) => b.status?.toUpperCase() === "CONFIRMED")
        .length,
      cancelled: bookings.filter((b) => b.status?.toUpperCase() === "CANCELLED")
        .length,
    };
  }, [bookings]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getStatusClass = (status) => {
    return (status || "unknown").toLowerCase();
  };

  return (
    <div className="admin-bookings">
      {/* HEADER */}
      <div className="admin-bookings-header">
        <div>
          <span className="admin-bookings-eyebrow">ADMINISTRATION</span>

          <h1>Booking Management</h1>

          <p>Monitor and manage customer bookings across EventSphere.</p>
        </div>

        <button
          className="booking-refresh-btn"
          onClick={fetchBookings}
          disabled={loading}
        >
          ↻ {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* STATISTICS */}
      <div className="booking-stats-grid">
        <div className="booking-stat-card">
          <span className="booking-stat-icon purple">▤</span>
          <div>
            <p>Total Bookings</p>
            <h2>{statistics.total}</h2>
          </div>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon orange">◷</span>
          <div>
            <p>Pending</p>
            <h2>{statistics.pending}</h2>
          </div>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon green">✓</span>
          <div>
            <p>Confirmed</p>
            <h2>{statistics.confirmed}</h2>
          </div>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon red">×</span>
          <div>
            <p>Cancelled</p>
            <h2>{statistics.cancelled}</h2>
          </div>
        </div>
      </div>

      {/* BOOKINGS TABLE */}
      <div className="booking-table-section">
        <div className="booking-table-header">
          <div>
            <h2>All Bookings</h2>
            <p>{filteredBookings.length} booking(s) found</p>
          </div>

          <div className="booking-filters">
            <input
              type="text"
              placeholder="Search ID, customer or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ?
          <div className="booking-message">Loading bookings...</div>
        : error ?
          <div className="booking-message booking-error">
            <p>{error}</p>
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        : filteredBookings.length === 0 ?
          <div className="booking-message">No bookings found.</div>
        : <div className="booking-table-wrapper">
            <table className="admin-booking-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="booking-id">#{booking.id}</td>

                    <td>
                      <span className="booking-customer-email">
                        {booking.customerEmail || "N/A"}
                      </span>
                    </td>

                    <td>
                      <div className="booking-event-name">
                        {booking.eventTitle || "Unknown Event"}
                      </div>
                      <small>Event #{booking.eventId}</small>
                    </td>

                    <td>{booking.quantity ?? 0}</td>

                    <td className="booking-amount">
                      {formatAmount(booking.totalAmount)}
                    </td>

                    <td>{formatDate(booking.bookingDate)}</td>

                    <td>
                      <span
                        className={`booking-status ${getStatusClass(
                          booking.status,
                        )}`}
                      >
                        {booking.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="booking-view-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View Details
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
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <span>BOOKING DETAILS</span>
                <h2>Booking #{selectedBooking.id}</h2>
              </div>

              <button
                className="booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ×
              </button>
            </div>

            <div className="booking-details-grid">
              <div className="booking-detail-item">
                <label>Customer Email</label>
                <p>{selectedBooking.customerEmail || "N/A"}</p>
              </div>

              <div className="booking-detail-item">
                <label>Event Name</label>
                <p>{selectedBooking.eventTitle || "N/A"}</p>
              </div>

              <div className="booking-detail-item">
                <label>Event ID</label>
                <p>{selectedBooking.eventId ?? "N/A"}</p>
              </div>

              <div className="booking-detail-item">
                <label>Ticket Quantity</label>
                <p>{selectedBooking.quantity ?? 0}</p>
              </div>

              <div className="booking-detail-item">
                <label>Total Amount</label>
                <p>{formatAmount(selectedBooking.totalAmount)}</p>
              </div>

              <div className="booking-detail-item">
                <label>Booking Date</label>
                <p>{formatDate(selectedBooking.bookingDate)}</p>
              </div>

              <div className="booking-detail-item full">
                <label>Booking Status</label>
                <span
                  className={`booking-status ${getStatusClass(
                    selectedBooking.status,
                  )}`}
                >
                  {selectedBooking.status || "UNKNOWN"}
                </span>
              </div>
            </div>

            <button
              className="booking-modal-done"
              onClick={() => setSelectedBooking(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminBookingManagement;
