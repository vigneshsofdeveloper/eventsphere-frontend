import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import "./DashboardBookings.css";
import api from "../../api/axiosConfig";

const fallbackImage =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop";

const HIDDEN_BOOKINGS_KEY = "eventsphere-hidden-booking-ids";

const FILTERS = ["ALL", "CONFIRMED", "PENDING", "CANCELLED"];

function getSavedHiddenIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(HIDDEN_BOOKINGS_KEY) || "[]");
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

function DashboardBookings() {
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [hiddenIds, setHiddenIds] = useState(getSavedHiddenIds);

  const [expandedBooking, setExpandedBooking] = useState(null);
  const [bookingQrData, setBookingQrData] = useState(null);

  const [ticketStatusData, setTicketStatusData] = useState(null);
  const [ticketStatusLoading, setTicketStatusLoading] = useState(false);
  const [ticketStatusError, setTicketStatusError] = useState("");

  const [bookingToClear, setBookingToClear] = useState(null);
  const [undoBooking, setUndoBooking] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const undoTimerRef = useRef(null);

  // FETCH BOOKINGS AND EVENTS
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResult, eventResult] = await Promise.allSettled([
        api.get("/bookings"),
        api.get("/events"),
      ]);

      if (bookingResult.status === "rejected") {
        throw bookingResult.reason;
      }

      const bookingData = bookingResult.value.data;
      const eventData =
        eventResult.status === "fulfilled" ? eventResult.value.data : [];

      setBookings(Array.isArray(bookingData) ? bookingData : []);
      setEvents(Array.isArray(eventData) ? eventData : []);

      if (eventResult.status === "rejected") {
        console.error("Could not load event details:", eventResult.reason);
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to load your bookings. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // SAVE HIDDEN BOOKING IDS
  useEffect(() => {
    localStorage.setItem(HIDDEN_BOOKINGS_KEY, JSON.stringify(hiddenIds));
  }, [hiddenIds]);

  // FETCH TICKET STATUS AND PERSISTENT QR TOKEN
  useEffect(() => {
    if (expandedBooking === null || expandedBooking === undefined) {
      setBookingQrData(null);
      setTicketStatusData(null);
      setTicketStatusError("");
      setTicketStatusLoading(false);
      return;
    }

    let cancelled = false;
    let requestInProgress = false;

    const fetchTicketStatus = async () => {
      if (requestInProgress) return;

      requestInProgress = true;

      try {
        const response = await api.get(
          `/customer/tickets/booking/${expandedBooking}`,
        );

        if (!cancelled) {
          const data = response.data;

          setTicketStatusData(data);
          setTicketStatusError("");

          if (
            data.qrToken &&
            String(data.bookingId) === String(expandedBooking)
          ) {
            setBookingQrData({
              bookingId: data.bookingId,
              qrToken: data.qrToken,
            });
          } else {
            setBookingQrData(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to fetch ticket status:", err);

          setTicketStatusData(null);
          setBookingQrData(null);

          setTicketStatusError(
            err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to retrieve the latest ticket status.",
          );
        }
      } finally {
        requestInProgress = false;

        if (!cancelled) {
          setTicketStatusLoading(false);
        }
      }
    };

    setTicketStatusData(null);
    setBookingQrData(null);
    setTicketStatusError("");
    setTicketStatusLoading(true);

    fetchTicketStatus();

    const refreshInterval = setInterval(fetchTicketStatus, 10000);

    return () => {
      cancelled = true;
      clearInterval(refreshInterval);
    };
  }, [expandedBooking]);

  // CLEAR UNDO TIMER ON UNMOUNT
  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // EVENT MAP
  const eventMap = useMemo(
    () => new Map(events.map((event) => [String(event.id), event])),
    [events],
  );

  const visibleBookings = useMemo(
    () => bookings.filter((booking) => !hiddenIds.includes(String(booking.id))),
    [bookings, hiddenIds],
  );

  // BOOKING SUMMARY COUNTS
  const bookingCounts = useMemo(
    () => ({
      ALL: visibleBookings.length,
      CONFIRMED: visibleBookings.filter(
        (booking) => booking.status === "CONFIRMED",
      ).length,
      PENDING: visibleBookings.filter((booking) => booking.status === "PENDING")
        .length,
      CANCELLED: visibleBookings.filter(
        (booking) => booking.status === "CANCELLED",
      ).length,
    }),
    [visibleBookings],
  );

  // SEARCH AND FILTER
  const filteredBookings = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return visibleBookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "ALL" || booking.status === activeFilter;

      const matchesSearch =
        !search ||
        String(booking.id).includes(search) ||
        String(booking.eventId).includes(search) ||
        String(booking.eventTitle || "")
          .toLowerCase()
          .includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [visibleBookings, activeFilter, searchTerm]);

  const getEvent = (booking) => eventMap.get(String(booking.eventId));

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not available";
    return `${formatDate(date)} • ${formatTime(date)}`;
  };

  const getStatusClass = (status) => String(status || "PENDING").toLowerCase();

  const getCategory = (event) => {
    if (!event?.category) return event?.categoryName || "EVENT BOOKING";

    if (typeof event.category === "object") {
      return event.category.name || "EVENT BOOKING";
    }

    return event.category;
  };

  const getBookingImage = (booking, event) => {
    if (
      typeof booking.eventImageUrl === "string" &&
      booking.eventImageUrl.trim()
    ) {
      return booking.eventImageUrl.trim();
    }

    if (typeof event?.imageUrl === "string" && event.imageUrl.trim()) {
      return event.imageUrl.trim();
    }

    return fallbackImage;
  };

  const getEventProgress = (event) => {
    if (!event?.startDateTime) return null;

    const now = Date.now();
    const start = new Date(event.startDateTime).getTime();

    const end =
      event.endDateTime ? new Date(event.endDateTime).getTime() : null;

    if (Number.isNaN(start)) return null;

    if (end !== null && !Number.isNaN(end) && now >= end) {
      return "Completed";
    }

    if (now >= start) return "In progress";

    return "Upcoming";
  };

  const toggleBookingDetails = (bookingId) => {
    setExpandedBooking((current) =>
      String(current) === String(bookingId) ? null : bookingId,
    );
  };

  // HIDE BOOKING WITHOUT DELETING THE ACTUAL RECORD
  const handleClearBooking = () => {
    if (!bookingToClear) return;

    const removedBooking = bookingToClear;

    setHiddenIds((current) => [
      ...new Set([...current, String(removedBooking.id)]),
    ]);

    if (String(expandedBooking) === String(removedBooking.id)) {
      setExpandedBooking(null);
      setBookingQrData(null);
      setTicketStatusData(null);
    }

    setBookingToClear(null);
    setUndoBooking(removedBooking);

    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }

    undoTimerRef.current = setTimeout(() => {
      setUndoBooking(null);
      undoTimerRef.current = null;
    }, 3000);
  };

  // RESTORE HIDDEN BOOKING
  const handleUndoBooking = () => {
    if (!undoBooking) return;

    setHiddenIds((current) =>
      current.filter((id) => id !== String(undoBooking.id)),
    );

    setUndoBooking(null);

    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-bookings">
        <div className="bookings-page-heading">
          <div>
            <span className="dashboard-eyebrow">YOUR EXPERIENCES</span>
            <h1>My Bookings</h1>
            <p>Loading your event reservations...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-bookings">
        <div className="bookings-page-heading">
          <div>
            <span className="dashboard-eyebrow">YOUR EXPERIENCES</span>
            <h1>My Bookings</h1>
            <p>{error}</p>

            <button
              type="button"
              className="booking-ticket-btn"
              onClick={fetchBookings}
            >
              Try Again →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-bookings">
      {/* PAGE HEADING */}
      <div className="bookings-page-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR EXPERIENCES</span>
          <h1>My Bookings</h1>
          <p>Manage your reservations and keep track of your events.</p>
        </div>

        <div className="bookings-count">
          <strong>{visibleBookings.length}</strong>
          <span>Visible Bookings</span>
        </div>
      </div>

      {/* BOOKING SUMMARY */}
      <div className="booking-summary-grid">
        {FILTERS.map((filter) => (
          <button
            type="button"
            key={filter}
            className={`booking-summary-card ${
              activeFilter === filter ? "active" : ""
            } ${filter.toLowerCase()}`}
            onClick={() => setActiveFilter(filter)}
          >
            <span>
              {filter === "ALL" ?
                "Total Bookings"
              : filter === "CONFIRMED" ?
                "Confirmed"
              : filter === "PENDING" ?
                "Pending"
              : "Cancelled"}
            </span>

            <strong>{bookingCounts[filter]}</strong>
          </button>
        ))}
      </div>

      {/* UNDO NOTIFICATION */}
      {undoBooking && (
        <div
          className="booking-undo-notification"
          role="status"
          aria-live="polite"
        >
          <div className="undo-message">
            <span className="undo-success-icon">✓</span>
            <span>
              Booking <strong>#{undoBooking.id}</strong> hidden.
            </span>
          </div>

          <button
            type="button"
            className="booking-undo-btn"
            onClick={handleUndoBooking}
          >
            Undo
          </button>
        </div>
      )}

      {/* SEARCH AND FILTER */}
      <div className="booking-toolbar">
        <div className="booking-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            placeholder="Search by event name or booking ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search bookings"
          />
        </div>

        <div className="booking-filter-list">
          {FILTERS.map((filter) => (
            <button
              type="button"
              key={filter}
              className={activeFilter === filter ? "active" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter === "ALL" ? "All" : filter}
            </button>
          ))}
        </div>
      </div>

      {/* BOOKINGS LIST */}
      <div className="bookings-list">
        {filteredBookings.length === 0 ?
          <div className="booking-empty-state">
            <div className="booking-empty-icon">◎</div>

            <h2>
              {visibleBookings.length === 0 ?
                "No visible bookings"
              : "No matching bookings"}
            </h2>

            <p>
              {visibleBookings.length === 0 ?
                "Your event reservations will appear here once you book an event."
              : "Try another search term or change the selected status filter."}
            </p>

            {(searchTerm || activeFilter !== "ALL") && (
              <button
                type="button"
                className="booking-ticket-btn"
                onClick={() => {
                  setSearchTerm("");
                  setActiveFilter("ALL");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        : filteredBookings.map((booking) => {
            const event = getEvent(booking);
            const isExpanded = String(expandedBooking) === String(booking.id);
            const isConfirming = bookingToClear?.id === booking.id;

            const total = Number(booking.totalAmount) || 0;
            const quantity = Number(booking.quantity) || 0;
            const unitPrice = quantity > 0 ? total / quantity : 0;

            const status = booking.status || "PENDING";
            const eventDate = event?.startDateTime;
            const eventEndDate = event?.endDateTime;
            const eventProgress = getEventProgress(event);
            const venue = event?.venue || "Venue not available";

            const directionsUrl =
              event?.venue ?
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  event.venue,
                )}`
              : null;

            // QR EXPIRY
            const eventEndTimestamp =
              eventEndDate ? new Date(eventEndDate).getTime() : NaN;

            const isEventExpired =
              Number.isFinite(eventEndTimestamp) &&
              Date.now() >= eventEndTimestamp;

            // CHECK QR OWNERSHIP
            const hasBookingQr =
              isExpanded &&
              String(bookingQrData?.bookingId) === String(booking.id) &&
              Boolean(bookingQrData?.qrToken);

            // CHECK TICKET STATUS
            const hasActualTicketStatus =
              String(ticketStatusData?.bookingId) === String(booking.id) &&
              Array.isArray(ticketStatusData?.tickets);

            const actualTicketStatuses =
              hasActualTicketStatus ?
                ticketStatusData.tickets.map((ticket) =>
                  String(ticket.status || "").toUpperCase(),
                )
              : [];

            // COMBINED TICKET STATUS
            const qrStatus =
              (
                actualTicketStatuses.length > 0 &&
                actualTicketStatuses.every(
                  (ticketStatus) => ticketStatus === "USED",
                )
              ) ?
                "USED"
              : (
                actualTicketStatuses.length > 0 &&
                actualTicketStatuses.every(
                  (ticketStatus) => ticketStatus === "CANCELLED",
                )
              ) ?
                "CANCELLED"
              : (
                actualTicketStatuses.length > 0 &&
                actualTicketStatuses.every(
                  (ticketStatus) => ticketStatus === "ACTIVE",
                )
              ) ?
                "ACTIVE"
              : actualTicketStatuses.length > 0 ? "MIXED"
              : "UNKNOWN";

            const canShowQr =
              status === "CONFIRMED" &&
              hasBookingQr &&
              hasActualTicketStatus &&
              qrStatus === "ACTIVE" &&
              !ticketStatusLoading &&
              !isEventExpired;

            return (
              <article className="booking-card" key={booking.id}>
                {/* MAIN BOOKING INFORMATION */}
                <div className="booking-card-main">
                  <img
                    className="booking-event-image"
                    src={getBookingImage(booking, event)}
                    alt={booking.eventTitle || "Booked event"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImage;
                    }}
                  />

                  <div className="booking-card-info">
                    <span className="booking-category">
                      {getCategory(event)}
                    </span>

                    <h2>{booking.eventTitle || "Event"}</h2>

                    <div className="booking-meta">
                      <span>
                        📅{" "}
                        {eventDate ?
                          formatDate(eventDate)
                        : "Event date not available"}
                      </span>

                      <span>📍 {venue}</span>

                      <span>
                        Booking date: {formatDate(booking.bookingDate)}
                      </span>
                    </div>

                    {eventProgress && (
                      <span className="booking-event-progress">
                        {eventProgress}
                      </span>
                    )}
                  </div>

                  <div className="booking-status-group">
                    <span
                      className={`booking-card-status ${getStatusClass(
                        status,
                      )}`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                {/* BOOKING FOOTER */}
                <div className="booking-card-footer">
                  <div>
                    <span>Booking ID</span>
                    <strong>#{booking.id}</strong>
                  </div>

                  <div>
                    <span>Tickets</span>
                    <strong>{quantity}</strong>
                  </div>

                  <div>
                    <span>Ticket Price</span>
                    <strong>{formatPrice(unitPrice)}</strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>

                  <div className="booking-card-actions">
                    <button
                      type="button"
                      className="booking-ticket-btn"
                      onClick={() => toggleBookingDetails(booking.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? "Hide Details ↑" : "View Details →"}
                    </button>

                    <button
                      type="button"
                      className="individual-clear-btn"
                      onClick={() => {
                        setBookingToClear(isConfirming ? null : booking);
                      }}
                      aria-label={`Remove booking ${booking.id} from dashboard`}
                      title="Remove from My Bookings"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="m19 6-1 14H6L5 6" />
                        <path d="M10 11v5M14 11v5" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* REMOVE CONFIRMATION */}
                {isConfirming && (
                  <div className="booking-inline-confirmation">
                    <div className="inline-confirmation-content">
                      <div className="inline-confirmation-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="m19 6-1 14H6L5 6" />
                        </svg>
                      </div>

                      <div>
                        <h3>Remove this booking?</h3>
                        <p>
                          This only hides booking #{booking.id} from your
                          dashboard. Your actual booking and payment records
                          will remain unchanged.
                        </p>
                      </div>
                    </div>

                    <div className="inline-confirmation-actions">
                      <button
                        type="button"
                        className="cancel-clear-btn"
                        onClick={() => setBookingToClear(null)}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        className="confirm-clear-btn"
                        onClick={handleClearBooking}
                      >
                        Remove Booking
                      </button>
                    </div>
                  </div>
                )}

                {/* EXPANDED DETAILS */}
                {isExpanded && (
                  <div className="booking-expanded-details">
                    <h3>Booking Information</h3>

                    {/* RESPONSIVE BOOKING INFORMATION GRID */}
                    <div className="booking-details-grid">
                      <div className="booking-detail-item">
                        <span>Booking Reference</span>
                        <strong>#{booking.id}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Booking Status</span>
                        <strong
                          className={`detail-status ${getStatusClass(status)}`}
                        >
                          {status}
                        </strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Event Name</span>
                        <strong>{booking.eventTitle || "Event"}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Event ID</span>
                        <strong>{booking.eventId}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Category</span>
                        <strong>{getCategory(event)}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Venue</span>
                        <strong>{venue}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Event Date</span>
                        <strong>{formatDate(eventDate)}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Event Start Time</span>
                        <strong>{formatTime(eventDate)}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Event End Time</span>
                        <strong>{formatTime(eventEndDate)}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Organizer</span>
                        <strong>{event?.organizer || "Not available"}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Ticket Price (per ticket)</span>
                        <strong>{formatPrice(unitPrice)}</strong>
                      </div>

                      <div className="booking-detail-item">
                        <span>Number of Tickets</span>
                        <strong>{quantity}</strong>
                      </div>

                      <div className="booking-detail-item booking-detail-wide">
                        <span>Customer Email</span>
                        <strong>
                          {booking.customerEmail || "Not available"}
                        </strong>
                      </div>

                      <div className="booking-detail-item booking-detail-wide">
                        <span>Booking Date</span>
                        <strong>{formatDateTime(booking.bookingDate)}</strong>
                      </div>

                      <div className="booking-detail-item booking-detail-total">
                        <span>Total Amount</span>
                        <strong>{formatPrice(total)}</strong>
                      </div>
                    </div>

                    {/* BOOKING QR CODE */}
                    <div className="booking-qr-section">
                      <div className="booking-qr-heading">
                        <h3>Your Booking QR Code</h3>

                        <p>
                          One QR code covers all {quantity} ticket
                          {quantity === 1 ? "" : "s"} in this booking.
                        </p>
                      </div>

                      {status !== "CONFIRMED" ?
                        <div className="booking-qr-message booking-qr-warning">
                          <strong>QR Code Not Available</strong>
                          <p>
                            Your booking must be confirmed before a QR code can
                            be used.
                          </p>
                        </div>
                      : isEventExpired ?
                        <div className="booking-qr-message booking-qr-expired">
                          <strong>QR Code Expired</strong>
                          <p>
                            This event has ended. This booking QR code is no
                            longer valid.
                          </p>
                        </div>
                      : ticketStatusLoading ?
                        <div className="booking-qr-message">
                          <strong>Checking Ticket Status...</strong>
                          <p>
                            Retrieving the latest information from the server.
                          </p>
                        </div>
                      : ticketStatusError ?
                        <div className="booking-qr-message booking-qr-warning">
                          <strong>Ticket Status Unavailable</strong>
                          <p>{ticketStatusError}</p>
                        </div>
                      : !hasActualTicketStatus ?
                        <div className="booking-qr-message">
                          <strong>Ticket Information Not Found</strong>
                          <p>
                            The server did not return ticket information for
                            this booking.
                          </p>
                        </div>
                      : qrStatus === "USED" ?
                        <div className="booking-qr-message booking-qr-used">
                          <strong>Tickets Already Checked In</strong>
                          <p>
                            All {ticketStatusData.totalTickets} tickets in this
                            booking have been checked in.
                          </p>
                          <p>
                            Check-in time:{" "}
                            {formatDateTime(
                              ticketStatusData.tickets[0]?.usedAt,
                            )}
                          </p>
                        </div>
                      : qrStatus === "CANCELLED" ?
                        <div className="booking-qr-message booking-qr-warning">
                          <strong>QR Code Cancelled</strong>
                          <p>
                            All tickets in this booking have been cancelled.
                          </p>
                        </div>
                      : qrStatus === "MIXED" ?
                        <div className="booking-qr-message booking-qr-warning">
                          <strong>Ticket Status Requires Attention</strong>
                          <p>
                            Tickets in this booking have different statuses.
                            Please contact the event organizer.
                          </p>
                        </div>
                      : canShowQr ?
                        <div className="booking-qr-content">
                          <div className="booking-qr-image">
                            <QRCodeSVG
                              value={bookingQrData.qrToken}
                              size={220}
                              level="H"
                              includeMargin
                              bgColor="#ffffff"
                              fgColor="#111111"
                            />
                          </div>

                          <div className="booking-qr-info">
                            <strong>Booking #{booking.id}</strong>

                            <span>
                              {quantity} ticket
                              {quantity === 1 ? "" : "s"} included
                            </span>

                            <span className="booking-qr-active-status">
                              ● Active QR Code
                            </span>

                            <p>
                              Show this QR code at the event entrance. All
                              tickets in this booking will be checked in
                              together.
                            </p>
                          </div>
                        </div>
                      : <div className="booking-qr-message">
                          <strong>QR Code Not Found</strong>
                          <p>
                            The QR token is not available from the server.
                            Please contact the event organizer if this problem
                            continues.
                          </p>
                        </div>
                      }
                    </div>

                    {directionsUrl && (
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="booking-directions-btn"
                      >
                        Get Directions ↗
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })
        }
      </div>
    </div>
  );
}

export default DashboardBookings;
