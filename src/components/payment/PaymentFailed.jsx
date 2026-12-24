import "./PaymentFailed.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200";

// Keep category image URLs consistent with the backend.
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

  const key = (categoryName || "").trim().toLowerCase();

  return images[key] || FALLBACK_IMAGE;
};

// Always prioritize the saved backend event image.
const getEventImage = (event, booking) => {
  if (typeof event?.imageUrl === "string" && event.imageUrl.trim()) {
    return event.imageUrl.trim();
  }

  if (
    typeof booking?.eventImageUrl === "string" &&
    booking.eventImageUrl.trim()
  ) {
    return booking.eventImageUrl.trim();
  }

  if (typeof event?.image === "string" && event.image.trim()) {
    return event.image.trim();
  }

  return getCategoryImage(
    event?.categoryName || event?.category?.name || event?.category,
  );
};

function PaymentFailed({ bookingData, onRetryPayment, onBackHome }) {
  if (!bookingData?.event) return null;

  const { event, quantity, booking } = bookingData;

  const totalAmount = Number(
    booking?.totalAmount ??
      bookingData.totalAmount ??
      Number(event.ticketPrice || 0) * quantity,
  );

  const categoryName =
    event.categoryName || event.category?.name || event.category || "Event";

  const eventImage = getEventImage(event, booking);

  const formatPrice = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "To be announced";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "To be announced";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleImageError = (imageEvent) => {
    const imageElement = imageEvent.currentTarget;

    if (imageElement.dataset.fallbackApplied === "true") {
      return;
    }

    imageElement.dataset.fallbackApplied = "true";
    imageElement.src = FALLBACK_IMAGE;
  };

  return (
    <section className="payment-result-page">
      <div className="payment-result-card failed-card">
        {/* Failure Animation */}
        <div className="failed-animation">
          <div className="failed-circle">
            <span>×</span>
          </div>
        </div>

        <span className="result-eyebrow">EVENTSPHERE CHECKOUT</span>

        <h1>Payment Failed</h1>

        <p className="result-message">
          We couldn't complete your payment. Don't worry — your event details
          are still available. You can try again.
        </p>

        <div className="failed-status">
          <span>●</span> Demo payment unsuccessful
        </div>

        <div className="result-divider" />

        {/* Event Details */}
        <div className="result-event-details">
          <img src={eventImage} alt={event.title} onError={handleImageError} />

          <div>
            <span>YOUR EVENT</span>
            <h2>{event.title}</h2>
            <p>{categoryName}</p>
          </div>
        </div>

        {/* Booking Summary */}
        <div className="result-summary">
          <div>
            <span>Tickets</span>
            <strong>{quantity}</strong>
          </div>

          <div>
            <span>Event Date</span>
            <strong>{formatDate(event.startDateTime)}</strong>
          </div>

          <div>
            <span>Amount</span>
            <strong>{formatPrice(totalAmount)}</strong>
          </div>
        </div>

        <p className="result-demo-note">
          This payment was processed using EventSphere's simulated backend
          payment system. No real money was charged.
        </p>

        <div className="result-actions">
          <button
            type="button"
            className="failed-retry-btn"
            onClick={onRetryPayment}
          >
            Try Again →
          </button>

          <button
            type="button"
            className="result-secondary-btn"
            onClick={onBackHome}
          >
            Back to Home
          </button>
        </div>
      </div>
    </section>
  );
}

export default PaymentFailed;
