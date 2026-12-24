import { useState } from "react";
import "./PaymentPage.css";
import api from "../../api/axiosConfig";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200";

// Category images matching the backend EventService.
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

// Get the same image saved against the selected event.
const getEventImage = (event, booking) => {
  if (event?.imageUrl?.trim()) {
    return event.imageUrl.trim();
  }

  if (booking?.eventImageUrl?.trim()) {
    return booking.eventImageUrl.trim();
  }

  if (event?.image?.trim()) {
    return event.image.trim();
  }

  return getCategoryImage(
    event?.categoryName || event?.category?.name || event?.category,
  );
};

function PaymentPage({
  bookingData,
  onBack,
  onPaymentComplete,
  onPaymentFailed,
}) {
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!bookingData?.event) return null;

  const { event, quantity, booking } = bookingData;

  const categoryName =
    event.categoryName || event.category?.name || event.category || "Event";

  const eventImage = getEventImage(event, booking);

  const unitPrice = Number(event.ticketPrice) || 0;

  const totalAmount = Number(
    booking?.totalAmount ?? bookingData.totalAmount ?? unitPrice * quantity,
  );

  const bookingId = booking?.id ?? bookingData.bookingId;

  const formatPrice = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleImageError = (imageEvent) => {
    const imageElement = imageEvent.currentTarget;

    if (imageElement.dataset.fallbackApplied === "true") {
      return;
    }

    imageElement.dataset.fallbackApplied = "true";
    imageElement.src = getCategoryImage(categoryName);
  };

  const handlePayment = async () => {
    if (isProcessing || totalAmount <= 0 || !bookingId) return;

    setIsProcessing(true);
    setErrorMessage("");

    try {
      const response = await api.post(`/payments/${bookingId}`, {
        simulateSuccess: true,
      });

      const paymentResult = response.data;

      // Preserve the selected event and its exact image URL.
      const updatedBookingData = {
        ...bookingData,

        event: {
          ...event,
          imageUrl: event.imageUrl || eventImage,
        },

        booking: {
          ...booking,
          ...paymentResult,
          eventImageUrl: booking?.eventImageUrl || eventImage,
        },

        bookingId,
        paymentMethod,
        amount: Number(paymentResult.amount ?? totalAmount),
        payment: paymentResult,
        paymentResponse: paymentResult,
      };

      if (
        paymentResult.paymentStatus === "SUCCESS" &&
        paymentResult.bookingStatus === "CONFIRMED"
      ) {
        onPaymentComplete?.(updatedBookingData);
      } else {
        onPaymentFailed?.(updatedBookingData);
      }
    } catch (error) {
      console.error("Payment API Error:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to process payment. Please try again.";

      setErrorMessage(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section className="payment-page">
      <div className="payment-container">
        <button
          type="button"
          className="payment-back-btn"
          onClick={onBack}
          disabled={isProcessing}
        >
          ← Back to Booking
        </button>

        <div className="payment-heading">
          <span>✦ EVENTSPHERE CHECKOUT</span>
          <h1>Complete Your Payment</h1>
          <p>You're one step away from an unforgettable experience.</p>
        </div>

        <div className="payment-progress">
          <div className="payment-progress-step completed">
            <span>✓</span>
            <strong>Booking</strong>
          </div>

          <div className="payment-progress-line active" />

          <div className="payment-progress-step active">
            <span>2</span>
            <strong>Payment</strong>
          </div>

          <div className="payment-progress-line" />

          <div className="payment-progress-step">
            <span>3</span>
            <strong>Confirmation</strong>
          </div>
        </div>

        <div className="payment-layout">
          <div className="payment-main">
            <div className="payment-section-card">
              <div className="payment-section-heading">
                <div>
                  <span>PAYMENT OPTIONS</span>
                  <h2>Select Payment Method</h2>
                </div>

                <span className="payment-heading-icon">💳</span>
              </div>

              <div className="payment-methods">
                <button
                  type="button"
                  className={`payment-method ${
                    paymentMethod === "upi" ? "selected" : ""
                  }`}
                  onClick={() => setPaymentMethod("upi")}
                  aria-pressed={paymentMethod === "upi"}
                  disabled={isProcessing}
                >
                  <span className="payment-method-icon">📱</span>

                  <span>
                    <strong>UPI Payment</strong>
                    <small>Google Pay, PhonePe, Paytm</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === "upi" ? "✓" : ""}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-method ${
                    paymentMethod === "card" ? "selected" : ""
                  }`}
                  onClick={() => setPaymentMethod("card")}
                  aria-pressed={paymentMethod === "card"}
                  disabled={isProcessing}
                >
                  <span className="payment-method-icon">💳</span>

                  <span>
                    <strong>Credit / Debit Card</strong>
                    <small>Visa, Mastercard, RuPay</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === "card" ? "✓" : ""}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-method ${
                    paymentMethod === "netbanking" ? "selected" : ""
                  }`}
                  onClick={() => setPaymentMethod("netbanking")}
                  aria-pressed={paymentMethod === "netbanking"}
                  disabled={isProcessing}
                >
                  <span className="payment-method-icon">🏦</span>

                  <span>
                    <strong>Net Banking</strong>
                    <small>Pay directly through your bank</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === "netbanking" ? "✓" : ""}
                  </span>
                </button>
              </div>
            </div>

            <div className="payment-security-card">
              <span>🔒</span>

              <div>
                <strong>Secure Checkout</strong>
                <p>
                  This is a simulated payment processed through the EventSphere
                  backend. No real money will be charged.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="payment-error-message" role="alert">
                ⚠️ {errorMessage}
              </div>
            )}
          </div>

          <aside className="payment-order-summary">
            <span className="payment-summary-label">YOUR ORDER</span>

            <h2>Order Summary</h2>

            <div className="payment-event-preview">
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

            {bookingId && (
              <div className="payment-summary-row">
                <span>Booking ID</span>
                <strong>#{bookingId}</strong>
              </div>
            )}

            <div className="payment-summary-divider" />

            <div className="payment-summary-row">
              <span>Ticket Price</span>
              <strong>{formatPrice(unitPrice)}</strong>
            </div>

            <div className="payment-summary-row">
              <span>Quantity</span>
              <strong>× {quantity}</strong>
            </div>

            <div className="payment-summary-row">
              <span>Payment Method</span>

              <strong>
                {paymentMethod === "upi" ?
                  "UPI"
                : paymentMethod === "card" ?
                  "Card"
                : "Net Banking"}
              </strong>
            </div>

            <div className="payment-summary-divider" />

            <div className="payment-summary-total">
              <span>Total Payable</span>
              <strong>{formatPrice(totalAmount)}</strong>
            </div>

            <button
              type="button"
              className="payment-submit-btn"
              onClick={handlePayment}
              disabled={isProcessing || totalAmount <= 0 || !bookingId}
            >
              {isProcessing ?
                "Processing Payment..."
              : `Pay ${formatPrice(totalAmount)}`}

              {!isProcessing && <span>→</span>}
            </button>

            <p className="payment-footer-note">
              ✦ Simulated payment — no real money will be charged.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default PaymentPage;
