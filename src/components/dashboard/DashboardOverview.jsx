
import { useEffect, useState } from "react";
import "./DashboardOverview.css";
import api from "../../api/axiosConfig";

function DashboardOverview({ userName = "User", onNavigate, onResumeBooking }) {
  // USER ROLE
  const userRole = (localStorage.getItem("eventsphere-role") || "")
    .toUpperCase()
    .replace(/^ROLE_/, "");

  const isAdmin = userRole === "ADMIN";
  const isCustomer = userRole === "CUSTOMER";
  const isOrganizer = userRole === "ORGANIZER";

  const organizerEmail = (
    localStorage.getItem("eventsphere-email") || ""
  ).toLowerCase();

  // NORMALIZE BOOKING STATUS
  const getBookingStatus = (booking) =>
    String(booking?.status || "").trim().toUpperCase();

  // STATE
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [organizerBookings, setOrganizerBookings] = useState([]);
  const [organizerEvents, setOrganizerEvents] = useState([]);
  const [adminDashboard, setAdminDashboard] = useState(null);

  const [upcomingCount, setUpcomingCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checkingBookingId, setCheckingBookingId] = useState(null);
  const [availabilityResults, setAvailabilityResults] = useState({});

  // LOAD ROLE-BASED DASHBOARD DATA
  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // ADMIN DASHBOARD
        if (isAdmin) {
          const response = await api.get("/admin/dashboard", {
            signal: controller.signal,
          });

          if (controller.signal.aborted) return;

          setAdminDashboard(response.data);
          return;
        }

        // CUSTOMER DASHBOARD
        if (isCustomer) {
          const [bookingResponse, eventResponse] = await Promise.all([
            api.get("/bookings", {
              signal: controller.signal,
            }),
            api.get("/events", {
              signal: controller.signal,
            }),
          ]);

          if (controller.signal.aborted) return;

          const bookingList = Array.isArray(bookingResponse.data)
            ? bookingResponse.data
            : [];

          const eventList = Array.isArray(eventResponse.data)
            ? eventResponse.data
            : [];

          // DEBUG: VERIFY ACTUAL BOOKING DATA FROM BACKEND
          console.log("CUSTOMER BOOKINGS FROM API:", bookingList);

          console.table(
            bookingList.map((booking) => ({
              bookingId: booking.id,
              status: booking.status,
              normalizedStatus: getBookingStatus(booking),
              eventId: booking.eventId,
              quantity: booking.quantity,
              totalAmount: booking.totalAmount,
            })),
          );

          setBookings(bookingList);
          setEvents(eventList);

          const now = new Date();

          setUpcomingCount(
            eventList.filter((event) => {
              if (!event.startDateTime) return false;

              const eventDate = new Date(event.startDateTime);

              return !Number.isNaN(eventDate.getTime()) && eventDate >= now;
            }).length,
          );

          try {
            const parsedFavorites = JSON.parse(
              localStorage.getItem("eventsphere-favorites") || "[]",
            );

            setFavoriteCount(
              Array.isArray(parsedFavorites) ? parsedFavorites.length : 0,
            );
          } catch (storageError) {
            console.error("Unable to read favorites:", storageError);
          }

          return;
        }

        // ORGANIZER DASHBOARD
        if (isOrganizer) {
          const [bookingResponse, eventResponse] = await Promise.all([
            api.get("/bookings/organizer", {
              signal: controller.signal,
            }),
            api.get("/events", {
              signal: controller.signal,
            }),
          ]);

          if (controller.signal.aborted) return;

          const bookingList = Array.isArray(bookingResponse.data)
            ? bookingResponse.data
            : [];

          const eventList = Array.isArray(eventResponse.data)
            ? eventResponse.data
            : [];

          const ownEvents = eventList.filter(
            (event) =>
              (event.organizerEmail || "").toLowerCase() === organizerEmail,
          );

          setOrganizerBookings(bookingList);
          setOrganizerEvents(ownEvents);
        }
      } catch (err) {
        if (controller.signal.aborted || err.code === "ERR_CANCELED") {
          return;
        }

        console.error("Dashboard loading failed:", err);

        if (err.response?.status === 401) {
          setError("Your session has expired. Please log in again.");
        } else if (err.response?.status === 403) {
          setError("You don't have permission to view this information.");
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard information. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => controller.abort();
  }, [isAdmin, isCustomer, isOrganizer, organizerEmail]);

  // FORMAT HELPERS
  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const formatDateTime = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const currentDate = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  // RECENT CUSTOMER BOOKINGS
  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.bookingDate || 0).getTime() -
        new Date(a.bookingDate || 0).getTime(),
    )
    .slice(0, 3);

  // RECENT ORGANIZER BOOKINGS
  const recentOrganizerBookings = [...organizerBookings]
    .sort(
      (a, b) =>
        new Date(b.bookingDate || 0).getTime() -
        new Date(a.bookingDate || 0).getTime(),
    )
    .slice(0, 5);

  // FIND EVENT FOR CUSTOMER BOOKING
  const getBookingEvent = (booking) =>
    events.find((event) => Number(event.id) === Number(booking.eventId));

  // ORGANIZER STATISTICS
  const confirmedOrganizerBookings = organizerBookings.filter(
    (booking) => getBookingStatus(booking) === "CONFIRMED",
  );

  const organizerTotalRevenue = confirmedOrganizerBookings.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0,
  );

  const organizerTicketsSold = confirmedOrganizerBookings.reduce(
    (total, booking) => total + Number(booking.quantity || 0),
    0,
  );

  const organizerUpcomingEvents = organizerEvents.filter((event) => {
    if (!event.startDateTime) return false;

    const eventDate = new Date(event.startDateTime);

    return !Number.isNaN(eventDate.getTime()) && eventDate >= new Date();
  });

  const organizerStats = [
    {
      icon: "▣",
      label: "My Events",
      value: organizerEvents.length,
      change: "Events you created",
      color: "purple",
    },
    {
      icon: "🎟",
      label: "Total Bookings",
      value: organizerBookings.length,
      change: "Bookings received",
      color: "cyan",
    },
    {
      icon: "✓",
      label: "Tickets Sold",
      value: organizerTicketsSold,
      change: "Confirmed bookings",
      color: "pink",
    },
    {
      icon: "₹",
      label: "Total Revenue",
      value: formatPrice(organizerTotalRevenue),
      change: "Successful bookings",
      color: "purple",
    },
  ];

  // CHECK LATEST CUSTOMER BOOKING AVAILABILITY
  const checkAvailability = async (booking) => {
    if (!booking?.id || !booking?.eventId) return;

    if (getBookingStatus(booking) !== "PENDING") {
      return;
    }

    if (checkingBookingId !== null) {
      return;
    }

    setCheckingBookingId(booking.id);

    setAvailabilityResults((previous) => ({
      ...previous,
      [booking.id]: null,
    }));

    try {
      const response = await api.get("/events");

      const latestEvents = Array.isArray(response.data)
        ? response.data
        : [];

      const latestEvent = latestEvents.find(
        (event) => Number(event.id) === Number(booking.eventId),
      );

      if (!latestEvent) {
        setAvailabilityResults((previous) => ({
          ...previous,
          [booking.id]: {
            available: false,
            message: "This event could not be found. It may have been removed.",
          },
        }));
        return;
      }

      if (latestEvent.availableTickets == null) {
        setAvailabilityResults((previous) => ({
          ...previous,
          [booking.id]: {
            available: false,
            message:
              "Ticket availability could not be verified. Please try again.",
          },
        }));
        return;
      }

      const availableTickets = Number(latestEvent.availableTickets);
      const requestedTickets = Number(booking.quantity);

      if (
        !Number.isFinite(availableTickets) ||
        !Number.isFinite(requestedTickets) ||
        requestedTickets <= 0
      ) {
        setAvailabilityResults((previous) => ({
          ...previous,
          [booking.id]: {
            available: false,
            message: "Unable to verify the ticket information.",
          },
        }));
        return;
      }

      if (availableTickets >= requestedTickets) {
        setAvailabilityResults((previous) => ({
          ...previous,
          [booking.id]: {
            available: true,
            availableTickets,
            requestedTickets,
            event: latestEvent,
            message: "Good news! Enough tickets are currently available.",
          },
        }));
      } else {
        setAvailabilityResults((previous) => ({
          ...previous,
          [booking.id]: {
            available: false,
            availableTickets,
            requestedTickets,
            event: latestEvent,
            message:
              availableTickets === 0
                ? "Sorry, this event is currently sold out."
                : `Only ${availableTickets} tickets are available, but you requested ${requestedTickets}.`,
          },
        }));
      }
    } catch (err) {
      console.error("Availability check failed:", err);

      setAvailabilityResults((previous) => ({
        ...previous,
        [booking.id]: {
          available: false,
          message:
            err.response?.data?.message ||
            "Unable to check availability. Please try again.",
        },
      }));
    } finally {
      setCheckingBookingId(null);
    }
  };

  // RESUME EXISTING PENDING BOOKING
  const handleContinueToPayment = (booking, result) => {
    if (
      getBookingStatus(booking) !== "PENDING" ||
      !result?.available ||
      !result.event ||
      Number(result.availableTickets) < Number(booking.quantity)
    ) {
      return;
    }

    onResumeBooking?.(booking, result.event);
  };

  // ADMIN STATISTICS
  const adminStats = [
    {
      icon: "♙",
      label: "Total Users",
      value: adminDashboard?.totalUsers ?? 0,
      change: "Registered users",
      color: "purple",
    },
    {
      icon: "▣",
      label: "Total Events",
      value: adminDashboard?.totalEvents ?? 0,
      change: "Platform events",
      color: "cyan",
    },
    {
      icon: "🎟",
      label: "Total Bookings",
      value: adminDashboard?.totalBookings ?? 0,
      change: "All reservations",
      color: "pink",
    },
    {
      icon: "✓",
      label: "Confirmed Bookings",
      value: adminDashboard?.totalConfirmedBookings ?? 0,
      change: "Successfully confirmed",
      color: "cyan",
    },
    {
      icon: "♧",
      label: "Tickets Sold",
      value: adminDashboard?.totalTicketsSold ?? 0,
      change: "Total tickets",
      color: "purple",
    },
    {
      icon: "₹",
      label: "Total Revenue",
      value: formatPrice(adminDashboard?.totalRevenue),
      change: "Successful payments",
      color: "pink",
    },
  ];

  // CUSTOMER STATISTICS
  const customerStats = [
    {
      icon: "▣",
      label: "Total Bookings",
      value: bookings.length,
      change: "Your reservations",
      color: "purple",
    },
    {
      icon: "◷",
      label: "Upcoming Events",
      value: upcomingCount,
      change: "Available experiences",
      color: "cyan",
    },
    {
      icon: "♡",
      label: "Favorite Events",
      value: favoriteCount,
      change: "Events you love",
      color: "pink",
    },
  ];

  return (
    <div className="dashboard-overview">
      {/* WELCOME */}
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            {isAdmin
              ? "EVENTSPHERE ADMINISTRATION"
              : isOrganizer
                ? "EVENTSPHERE ORGANIZER"
                : "YOUR EVENTSPHERE"}
          </span>

          <h1>Welcome back, {userName}!</h1>

          <p>
            {isAdmin
              ? "Here's an overview of your EventSphere platform."
              : isOrganizer
                ? "Manage your events and monitor your event performance."
                : "Here's what's happening with your events and bookings."}
          </p>
        </div>

        <div className="dashboard-date">
          <span>◷</span>
          {currentDate}
        </div>
      </section>

      {error && <div className="dashboard-error-message">{error}</div>}

      {/* ADMIN DASHBOARD */}
      {isAdmin && (
        <>
          <section className="dashboard-stats">
            {adminStats.map((stat) => (
              <div className="dashboard-stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>

                <div className="stat-info">
                  <span>{stat.label}</span>

                  <strong>
                    {loading
                      ? "..."
                      : typeof stat.value === "number"
                        ? stat.value.toLocaleString("en-IN")
                        : stat.value}
                  </strong>

                  <small>{stat.change}</small>
                </div>
              </div>
            ))}
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">PLATFORM MANAGEMENT</span>
                <h2>Admin Overview</h2>
              </div>
            </div>

            <div className="dashboard-booking-message">
              <span className="empty-booking-icon">📊</span>
              <h3>Manage your EventSphere platform</h3>
              <p>
                Monitor users, events, bookings and revenue from your
                administration dashboard.
              </p>
            </div>
          </section>
        </>
      )}

      {/* CUSTOMER DASHBOARD */}
      {isCustomer && (
        <>
          <section className="dashboard-stats">
            {customerStats.map((stat) => (
              <div className="dashboard-stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
                <div className="stat-info">
                  <span>{stat.label}</span>
                  <strong>{loading ? "..." : stat.value}</strong>
                  <small>{stat.change}</small>
                </div>
              </div>
            ))}
          </section>

          {/* RECENT BOOKINGS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR ACTIVITY</span>
                <h2>Recent Bookings</h2>
              </div>

              <button
                className="dashboard-view-all"
                onClick={() => onNavigate?.("bookings")}
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="dashboard-booking-message">
                Loading your bookings...
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="dashboard-booking-message">
                <span className="empty-booking-icon">🎟️</span>
                <h3>No bookings yet</h3>
                <p>
                  Your event bookings will appear here once you book your first
                  event.
                </p>
              </div>
            ) : (
              <div className="dashboard-booking-list">
                {recentBookings.map((booking) => {
                  const event = getBookingEvent(booking);
                  const availability = availabilityResults[booking.id];

                  const status = getBookingStatus(booking);
                  const isPending = status === "PENDING";
                  const isConfirmed = status === "CONFIRMED";
                  const isCancelled = status === "CANCELLED";

                  const isChecking = checkingBookingId === booking.id;

                  return (
                    <article
                      className="dashboard-booking-card"
                      key={booking.id}
                    >
                      <div className="dashboard-booking-row">
                        <div className="booking-event-icon">🎟️</div>

                        <div className="booking-event-info">
                          <strong>{booking.eventTitle || "Event"}</strong>
                          <span>Booking #{booking.id}</span>
                        </div>

                        <span
                          className={`booking-status ${status.toLowerCase()}`}
                        >
                          {status || "UNKNOWN"}
                        </span>

                        <strong className="booking-price">
                          {formatPrice(booking.totalAmount)}
                        </strong>
                      </div>

                      <div className="booking-detail-grid">
                        <div className="booking-detail-item">
                          <span>Event Date & Time</span>
                          <strong>
                            {formatDateTime(event?.startDateTime)}
                          </strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Venue</span>
                          <strong>{event?.venue || "Venue unavailable"}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Booking Date</span>
                          <strong>{formatDateTime(booking.bookingDate)}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Ticket Quantity</span>
                          <strong>
                            {booking.quantity || 0}{" "}
                            {Number(booking.quantity) === 1
                              ? "Ticket"
                              : "Tickets"}
                          </strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Booking Status</span>
                          <strong
                            className={`booking-detail-status ${status.toLowerCase()}`}
                          >
                            {status || "UNKNOWN"}
                          </strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Total Amount</span>
                          <strong className="booking-detail-amount">
                            {formatPrice(booking.totalAmount)}
                          </strong>
                        </div>
                      </div>

                      {/* PENDING BOOKING */}
                      {isPending && (
                        <div className="booking-availability-section">
                          <div className="availability-heading">
                            <div>
                              <strong>Complete Your Booking</strong>
                              <p>
                                Check the latest ticket availability before
                                continuing to payment.
                              </p>
                            </div>

                            <span className="pending-indicator">
                              Payment Pending
                            </span>
                          </div>

                          {!availability && (
                            <button
                              className="availability-check-button"
                              onClick={() => checkAvailability(booking)}
                              disabled={
                                isChecking || checkingBookingId !== null
                              }
                            >
                              {isChecking
                                ? "Checking Availability..."
                                : "Check Availability"}
                            </button>
                          )}

                          {availability && (
                            <div
                              className={`availability-result ${
                                availability.available
                                  ? "available"
                                  : "unavailable"
                              }`}
                            >
                              <p className="availability-message">
                                {availability.message}
                              </p>

                              {availability.available && (
                                <>
                                  <p className="availability-count">
                                    Tickets currently available:{" "}
                                    <strong>
                                      {availability.availableTickets}
                                    </strong>
                                  </p>

                                  <button
                                    className="availability-continue-button"
                                    onClick={() =>
                                      handleContinueToPayment(
                                        booking,
                                        availability,
                                      )
                                    }
                                  >
                                    Continue to Payment →
                                  </button>

                                  <button
                                    className="availability-retry-button"
                                    onClick={() => checkAvailability(booking)}
                                    disabled={checkingBookingId !== null}
                                  >
                                    Refresh Availability
                                  </button>
                                </>
                              )}

                              {!availability.available && (
                                <button
                                  className="availability-retry-button"
                                  onClick={() => checkAvailability(booking)}
                                  disabled={checkingBookingId !== null}
                                >
                                  {isChecking ? "Checking..." : "Check Again"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* CONFIRMED BOOKING */}
                      {isConfirmed && (
                        <div className="booking-availability-section">
                          <div className="availability-heading">
                            <div>
                              <strong>Booking Confirmed</strong>
                              <p>
                                Your payment was successful. Your booking is
                                confirmed.
                              </p>
                            </div>

                            <span className="booking-status confirmed">
                              Paid
                            </span>
                          </div>
                        </div>
                      )}

                      {/* CANCELLED BOOKING */}
                      {isCancelled && (
                        <div className="booking-availability-section">
                          <div className="availability-heading">
                            <div>
                              <strong>Booking Cancelled</strong>
                              <p>
                                This booking is cancelled and cannot be paid
                                again.
                              </p>
                            </div>

                            <span className="booking-status cancelled">
                              Cancelled
                            </span>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {/* ORGANIZER DASHBOARD */}
      {isOrganizer && (
        <>
          <section className="dashboard-stats">
            {organizerStats.map((stat) => (
              <div className="dashboard-stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>

                <div className="stat-info">
                  <span>{stat.label}</span>

                  <strong>
                    {loading
                      ? "..."
                      : typeof stat.value === "number"
                        ? stat.value.toLocaleString("en-IN")
                        : stat.value}
                  </strong>

                  <small>{stat.change}</small>
                </div>
              </div>
            ))}
          </section>

          {/* ORGANIZER QUICK ACTIONS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">ORGANIZER WORKSPACE</span>
                <h2>Manage Your Business</h2>
              </div>
            </div>

            <div className="dashboard-booking-list">
              <article className="dashboard-booking-card">
                <div className="dashboard-booking-row">
                  <div className="booking-event-icon">🎪</div>

                  <div className="booking-event-info">
                    <strong>My Events</strong>
                    <span>Create, update and manage your events.</span>
                  </div>

                  <button
                    className="dashboard-view-all"
                    onClick={() => onNavigate?.("myEvents")}
                  >
                    Manage Events →
                  </button>
                </div>
              </article>

              <article className="dashboard-booking-card">
                <div className="dashboard-booking-row">
                  <div className="booking-event-icon">🎟️</div>

                  <div className="booking-event-info">
                    <strong>Event Bookings</strong>
                    <span>Review customer bookings for your events.</span>
                  </div>

                  <button
                    className="dashboard-view-all"
                    onClick={() => onNavigate?.("eventBookings")}
                  >
                    View Bookings →
                  </button>
                </div>
              </article>

              <article className="dashboard-booking-card">
                <div className="dashboard-booking-row">
                  <div className="booking-event-icon">₹</div>

                  <div className="booking-event-info">
                    <strong>Financial Management</strong>
                    <span>Track revenue, expenses and net profit.</span>
                  </div>

                  <button
                    className="dashboard-view-all"
                    onClick={() => onNavigate?.("finance")}
                  >
                    View Finance →
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* UPCOMING ORGANIZER EVENTS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR EVENT SCHEDULE</span>
                <h2>Upcoming Events</h2>
              </div>

              <button
                className="dashboard-view-all"
                onClick={() => onNavigate?.("myEvents")}
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="dashboard-booking-message">
                Loading your events...
              </div>
            ) : organizerUpcomingEvents.length === 0 ? (
              <div className="dashboard-booking-message">
                <span className="empty-booking-icon">🎪</span>
                <h3>No upcoming events</h3>
                <p>Create your next event and it will appear here.</p>

                <button
                  className="availability-back-button"
                  onClick={() => onNavigate?.("myEvents")}
                >
                  Create an Event
                </button>
              </div>
            ) : (
              <div className="dashboard-booking-list">
                {organizerUpcomingEvents
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(a.startDateTime) - new Date(b.startDateTime),
                  )
                  .slice(0, 5)
                  .map((event) => (
                    <article className="dashboard-booking-card" key={event.id}>
                      <div className="dashboard-booking-row">
                        <div className="booking-event-icon">🎪</div>

                        <div className="booking-event-info">
                          <strong>{event.title}</strong>
                          <span>{event.venue || "Venue unavailable"}</span>
                        </div>
                      </div>

                      <div className="booking-detail-grid">
                        <div className="booking-detail-item">
                          <span>Event Date</span>
                          <strong>{formatDateTime(event.startDateTime)}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Capacity</span>
                          <strong>{event.capacity ?? 0}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Available Tickets</span>
                          <strong>{event.availableTickets ?? "N/A"}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            )}
          </section>

          {/* RECENT ORGANIZER BOOKINGS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">BOOKING ACTIVITY</span>
                <h2>Recent Event Bookings</h2>
              </div>

              <button
                className="dashboard-view-all"
                onClick={() => onNavigate?.("eventBookings")}
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="dashboard-booking-message">
                Loading recent bookings...
              </div>
            ) : recentOrganizerBookings.length === 0 ? (
              <div className="dashboard-booking-message">
                <span className="empty-booking-icon">🎟️</span>
                <h3>No bookings received yet</h3>
                <p>Customer bookings for your events will appear here.</p>
              </div>
            ) : (
              <div className="dashboard-booking-list">
                {recentOrganizerBookings.map((booking) => {
                  const status = getBookingStatus(booking);

                  return (
                    <article className="dashboard-booking-card" key={booking.id}>
                      <div className="dashboard-booking-row">
                        <div className="booking-event-icon">🎟️</div>

                        <div className="booking-event-info">
                          <strong>{booking.eventTitle || "Event"}</strong>

                          <span>
                            Booking #{booking.id} ·{" "}
                            {booking.customerEmail || "Customer"}
                          </span>
                        </div>

                        <span
                          className={`booking-status ${status.toLowerCase()}`}
                        >
                          {status || "UNKNOWN"}
                        </span>
                      </div>

                      <div className="booking-detail-grid">
                        <div className="booking-detail-item">
                          <span>Booking Date</span>
                          <strong>{formatDateTime(booking.bookingDate)}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Tickets</span>
                          <strong>{booking.quantity || 0}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span>Booking Amount</span>
                          <strong className="booking-detail-amount">
                            {formatPrice(booking.totalAmount)}
                          </strong>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {/* FEATURED HIGHLIGHT */}
      <section className="dashboard-highlight">
        <div className="highlight-content">
          <span>
            {isAdmin
              ? "EVENTSPHERE PLATFORM"
              : isOrganizer
                ? "GROW YOUR EVENTS"
                : "DISCOVER SOMETHING NEW"}
          </span>

          <h2>
            {isAdmin
              ? "Your platform. Your overview. Your control."
              : isOrganizer
                ? "Create experiences people remember."
                : "Your next unforgettable experience awaits."}
          </h2>

          <p>
            {isAdmin
              ? "Keep track of platform activity and monitor EventSphere performance."
              : isOrganizer
                ? "Manage your events and monitor your financial performance."
                : "Explore exciting events, discover new experiences, and make memories with EventSphere."}
          </p>

          <button
            onClick={() =>
              onNavigate?.(
                isAdmin
                  ? "finance"
                  : isOrganizer
                    ? "finance"
                    : "bookings",
              )
            }
          >
            {isAdmin || isOrganizer
              ? "Financial Management"
              : "My Bookings"}

            <span>→</span>
          </button>
        </div>

        <div className="highlight-decoration">
          <span>✦</span>
          <span>✧</span>
          <span>✦</span>
        </div>
      </section>
    </div>
  );
}

export default DashboardOverview;
