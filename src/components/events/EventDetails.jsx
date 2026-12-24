import { useEffect, useState } from "react";
import "./EventDetails.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop";

function formatEventDate(dateTime) {
  if (!dateTime) return "Date to be announced";

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return "Date to be announced";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatEventTime(dateTime) {
  if (!dateTime) return "To be announced";

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return "To be announced";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function EventDetails({ event, onBack, onBookTickets }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [event?.id]);

  if (!event) return null;

  const numericPrice = Number(event.ticketPrice) || 0;
  const availableTickets = Math.max(0, Number(event.availableTickets) || 0);

  const category = event.categoryName || "General";
  const eventDate = formatEventDate(event.startDateTime);
  const eventTime = formatEventTime(event.startDateTime);
  const eventPrice = `₹${numericPrice.toLocaleString("en-IN")}`;
  const totalPrice = numericPrice * quantity;
  const formattedTotal = `₹${totalPrice.toLocaleString("en-IN")}`;

  const eventImage =
    typeof event.imageUrl === "string" && event.imageUrl.trim() ?
      event.imageUrl.trim()
    : typeof event.image === "string" && event.image.trim() ? event.image.trim()
    : fallbackImage;

  // VENUE MAP
  const venue = (event.venue || "").trim();

  const mapQuery = venue ? encodeURIComponent(venue) : "";

  const mapEmbedUrl =
    venue ? `https://www.google.com/maps?q=${mapQuery}&output=embed` : "";

  const directionsUrl =
    venue ? `https://www.google.com/maps/search/?api=1&query=${mapQuery}` : "";

  const handleQuantityChange = (value) => {
    setQuantity(Math.min(10, availableTickets, Math.max(1, value)));
  };

  const handleBooking = () => {
    if (onBookTickets && availableTickets > 0) {
      onBookTickets(event, quantity);
    }
  };

  return (
    <section className="event-details-page">
      <div className="event-details-container">
        <button className="event-back-btn" type="button" onClick={onBack}>
          ← Back to Events
        </button>

        {/* EVENT BANNER */}
        <div className="event-details-banner">
          <img
            src={eventImage}
            alt={event.title || "Event"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImage;
            }}
          />

          <div className="event-details-overlay">
            <span className="event-details-category">{category}</span>
            <h1>{event.title}</h1>
            <p>Discover an unforgettable experience with EventSphere.</p>
          </div>
        </div>

        <div className="event-details-content">
          {/* MAIN EVENT INFORMATION */}
          <div className="event-details-main">
            <div className="event-details-heading">
              <span>✦ EVENT INFORMATION</span>
              <h2>About This Event</h2>
            </div>

            <p className="event-description">
              {event.description ||
                `Join us for ${event.title}, an exciting ${category.toLowerCase()} experience. Discover something new, connect with people and create unforgettable memories.`}
            </p>

            <div className="event-information-grid">
              <div className="event-info-card">
                <span>📅</span>
                <div>
                  <small>Event Date</small>
                  <strong>{eventDate}</strong>
                </div>
              </div>

              <div className="event-info-card">
                <span>📍</span>
                <div>
                  <small>Location</small>
                  <strong>{venue || "To be announced"}</strong>
                </div>
              </div>

              <div className="event-info-card">
                <span>🕒</span>
                <div>
                  <small>Event Time</small>
                  <strong>{eventTime}</strong>
                </div>
              </div>

              <div className="event-info-card">
                <span>🎟️</span>
                <div>
                  <small>Category</small>
                  <strong>{category}</strong>
                </div>
              </div>

              <div className="event-info-card">
                <span>🎫</span>
                <div>
                  <small>Available Tickets</small>
                  <strong>{availableTickets}</strong>
                </div>
              </div>
            </div>

            {/* VENUE MAP SECTION */}
            <div className="event-venue-section">
              <div className="event-venue-heading">
                <div>
                  <span>✦ EVENT LOCATION</span>
                  <h2>Find the Venue</h2>
                  <p>Explore the event location and plan your journey.</p>
                </div>

                <span className="event-venue-icon">📍</span>
              </div>

              <div className="event-venue-address">
                <span>📌</span>
                <div>
                  <small>Event Venue</small>
                  <strong>{venue || "Location to be announced"}</strong>
                </div>
              </div>

              {venue ?
                <>
                  <div className="event-map-container">
                    <iframe
                      title={`Map showing ${venue}`}
                      src={mapEmbedUrl}
                      width="100%"
                      height="350"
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
                    className="event-directions-btn"
                  >
                    <span>↗</span>
                    Get Directions
                  </a>
                </>
              : <div className="event-map-unavailable">
                  <span>📍</span>
                  <p>The organizer has not added a venue for this event yet.</p>
                </div>
              }
            </div>
          </div>

          {/* TICKET BOOKING CARD */}
          <aside className="event-booking-card">
            <span className="booking-card-label">TICKET INFORMATION</span>

            <p>Starting from</p>
            <h2>{eventPrice}</h2>

            <div className="booking-divider" />

            <div className="booking-detail">
              <span>Event</span>
              <strong>{event.title}</strong>
            </div>

            <div className="booking-detail">
              <span>Date</span>
              <strong>{eventDate}</strong>
            </div>

            <div className="booking-detail">
              <span>Location</span>
              <strong>{venue || "To be announced"}</strong>
            </div>

            <div className="booking-detail">
              <span>Available</span>
              <strong>{availableTickets} tickets</strong>
            </div>

            <div className="ticket-quantity-section">
              <label>Number of Tickets</label>

              <div className="ticket-quantity-control">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1 || availableTickets === 0}
                  aria-label="Decrease ticket quantity"
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  type="button"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= Math.min(10, availableTickets)}
                  aria-label="Increase ticket quantity"
                >
                  +
                </button>
              </div>

              <small>
                Maximum {Math.min(10, availableTickets)} tickets per booking
              </small>
            </div>

            <div className="booking-divider" />

            <div className="booking-total">
              <span>Total Amount</span>
              <strong>{formattedTotal}</strong>
            </div>

            <button
              type="button"
              className="book-tickets-btn"
              onClick={handleBooking}
              disabled={
                !onBookTickets || numericPrice <= 0 || availableTickets <= 0
              }
            >
              {availableTickets <= 0 ? "Sold Out" : "Book Tickets"}
              {availableTickets > 0 && <span> →</span>}
            </button>

            <p className="booking-note">
              Your ticket booking will be confirmed after successful payment.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default EventDetails;
