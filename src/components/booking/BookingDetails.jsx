import { useState } from "react";
import "./BookingDetails.css";
import api from "../../api/axiosConfig";

const fallbackImage =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200";

const getCategoryImage = (categoryName) => {
  const images = {
    cricket:
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1200",
    football:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200",
    basketball:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200",
    badminton:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=1200",
    tennis:
      "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=1200",
    volleyball:
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=1200",
    athletics:
      "https://images.unsplash.com/photo-1533561052604-c3beb6d55b8d?w=1200",
    esports: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200",
    music:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200",
    business:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200",
    education:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200",
    art: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200",
    travel:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
    technology:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
    "software development":
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
    "advanced software development":
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
  };

  const key = String(
    typeof categoryName === "object" ?
      categoryName?.name || ""
    : categoryName || "",
  )
    .trim()
    .toLowerCase();

  const matchedCategory = Object.keys(images).find(
    (category) => key === category || key.includes(category),
  );

  return matchedCategory ? images[matchedCategory] : fallbackImage;
};

const getEventImage = (event) => {
  const category =
    event?.categoryName || event?.category?.name || event?.category || "";

  const categoryText =
    typeof category === "object" ? category?.name || "" : category;

  // Always use the cricket image for cricket events.
  if (String(categoryText).toLowerCase().includes("cricket")) {
    return getCategoryImage("cricket");
  }

  if (event?.imageUrl?.trim()) {
    return event.imageUrl.trim();
  }

  if (event?.image?.trim()) {
    return event.image.trim();
  }

  return getCategoryImage(categoryText);
};

function BookingDetails({ bookingData, onBack, onContinue }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!bookingData?.event) return null;

  const { event, quantity } = bookingData;

  const eventImage = getEventImage(event);

  const categoryName =
    event.categoryName ||
    event.category?.name ||
    (typeof event.category === "string" ? event.category : "") ||
    "Event";

  const venue = (event.venue || "").trim();

  const unitPrice = Number(event.ticketPrice) || 0;
  const subtotal = unitPrice * quantity;

  // VENUE MAP
  const mapQuery = venue ? encodeURIComponent(venue) : "";

  const mapEmbedUrl =
    venue ? `https://www.google.com/maps?q=${mapQuery}&output=embed` : "";

  const directionsUrl =
    venue ? `https://www.google.com/maps/search/?api=1&query=${mapQuery}` : "";

  const formatPrice = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "Date to be announced";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date to be announced";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "Time to be announced";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Time to be announced";
    }

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleImageError = (imageEvent) => {
    const imageElement = imageEvent.currentTarget;

    if (imageElement.dataset.fallbackApplied === "true") return;

    imageElement.dataset.fallbackApplied = "true";

    imageElement.src = getCategoryImage(categoryName);
  };

  const handleContinue = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/bookings", {
        eventId: event.id,
        quantity: quantity,
      });

      const bookingResponse = response.data;

      const updatedBookingData = {
        ...bookingData,
        event: {
          ...event,
          imageUrl: eventImage,
        },
        booking: {
          ...bookingResponse,
          eventImageUrl: bookingResponse.eventImageUrl || eventImage,
        },
        bookingId: bookingResponse.id,
        totalAmount: bookingResponse.totalAmount,
      };

      onContinue?.(updatedBookingData);
    } catch (err) {
      console.error("Booking creation failed:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to create booking. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="booking-details-page">
      <div className="booking-details-container">
        <button
          type="button"
          className="booking-back-btn"
          onClick={onBack}
          disabled={loading}
        >
          ← Back to Event
        </button>

        <div className="booking-page-heading">
          <span>✦ EVENTSPHERE CHECKOUT</span>
          <h1>Complete Your Booking</h1>
          <p>Review your event details before proceeding to payment.</p>
        </div>

        <div className="booking-progress">
          <div className="booking-progress-step active">
            <span>1</span>
            <strong>Booking Details</strong>
          </div>

          <div className="booking-progress-line" />

          <div className="booking-progress-step">
            <span>2</span>
            <strong>Payment</strong>
          </div>

          <div className="booking-progress-line" />

          <div className="booking-progress-step">
            <span>3</span>
            <strong>Confirmation</strong>
          </div>
        </div>

        <div className="booking-details-layout">
          <div className="booking-main-content">
            {/* EVENT INFORMATION */}

            <div className="booking-section-card">
              <div className="booking-section-heading">
                <div>
                  <span>YOUR EXPERIENCE</span>
                  <h2>Event Information</h2>
                </div>

                <span className="booking-section-icon">🎟️</span>
              </div>

              <div className="booking-event-preview">
                <img
                  src={eventImage}
                  alt={event.title}
                  onError={handleImageError}
                />

                <div className="booking-event-info">
                  <span className="booking-event-category">{categoryName}</span>

                  <h3>{event.title}</h3>

                  <p>📅 {formatDate(event.startDateTime)}</p>

                  <p>📍 {venue || "Venue to be announced"}</p>

                  <p>🕒 {formatTime(event.startDateTime)}</p>
                </div>
              </div>
            </div>

            {/* VENUE MAP */}

            <div className="booking-section-card booking-venue-card">
              <div className="booking-section-heading">
                <div>
                  <span>EVENT LOCATION</span>
                  <h2>Find Your Venue</h2>
                </div>

                <span className="booking-section-icon">📍</span>
              </div>

              <div className="booking-venue-address">
                <span>📌</span>

                <div>
                  <small>Event Venue</small>
                  <strong>{venue || "Location to be announced"}</strong>
                </div>
              </div>

              {venue ?
                <>
                  <div className="booking-map-container">
                    <iframe
                      title={`Map showing ${venue}`}
                      src={mapEmbedUrl}
                      width="100%"
                      height="320"
                      style={{ border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>

                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="booking-directions-btn"
                  >
                    ↗ Get Directions
                  </a>
                </>
              : <div className="booking-map-unavailable">
                  📍 Venue location has not been added yet.
                </div>
              }
            </div>

            {/* TICKET SUMMARY */}

            <div className="booking-section-card">
              <div className="booking-section-heading">
                <div>
                  <span>TICKET SUMMARY</span>
                  <h2>Your Tickets</h2>
                </div>

                <span className="booking-section-icon">🎫</span>
              </div>

              <div className="booking-ticket-row">
                <div>
                  <strong>Standard Ticket</strong>
                  <p>General admission</p>
                </div>

                <strong>
                  {quantity} × {formatPrice(unitPrice)}
                </strong>
              </div>

              <div className="booking-quantity-info">
                <span>Number of tickets</span>
                <strong>{quantity}</strong>
              </div>
            </div>

            {/* IMPORTANT INFORMATION */}

            <div className="booking-section-card">
              <div className="booking-section-heading">
                <div>
                  <span>IMPORTANT INFORMATION</span>
                  <h2>Before You Continue</h2>
                </div>

                <span className="booking-section-icon">ℹ️</span>
              </div>

              <ul className="booking-information-list">
                <li>Review your event date and location carefully.</li>

                <li>Check the total amount before proceeding.</li>

                <li>
                  Your booking will be confirmed after successful payment.
                </li>
              </ul>
            </div>
          </div>

          {/* ORDER SUMMARY */}

          <aside className="booking-order-summary">
            <span className="booking-summary-label">ORDER SUMMARY</span>

            <h2>Booking Summary</h2>

            <div className="booking-summary-event">
              <img
                src={eventImage}
                alt={event.title}
                onError={handleImageError}
              />

              <div>
                <strong>{event.title}</strong>
                <span>{categoryName}</span>
              </div>
            </div>

            <div className="booking-summary-divider" />

            <div className="booking-summary-row">
              <span>Ticket Price</span>
              <strong>{formatPrice(unitPrice)}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Quantity</span>
              <strong>× {quantity}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="booking-summary-divider" />

            <div className="booking-summary-total">
              <span>Total Amount</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="button"
              className="booking-continue-btn"
              onClick={handleContinue}
              disabled={loading}
            >
              {loading ? "Creating Booking..." : "Continue to Payment"}

              {!loading && <span> →</span>}
            </button>

            <p className="booking-secure-note">✦ Secure checkout experience</p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default BookingDetails;
