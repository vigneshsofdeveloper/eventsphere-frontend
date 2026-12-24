import { useEffect } from "react";
import "./PaymentSuccess.css";
import { QRCodeSVG } from "qrcode.react";

const FALLBACK_IMAGE =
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

  return matchedCategory ? images[matchedCategory] : FALLBACK_IMAGE;
};

const getEventImage = (event, booking) => {
  const category =
    event?.categoryName ||
    event?.category?.name ||
    (typeof event?.category === "string" ? event.category : "");

  // Always use the cricket image for cricket events.
  if (String(category).toLowerCase().includes("cricket")) {
    return getCategoryImage("cricket");
  }

  if (event?.imageUrl?.trim()) return event.imageUrl.trim();
  if (booking?.eventImageUrl?.trim()) return booking.eventImageUrl.trim();
  if (event?.image?.trim()) return event.image.trim();

  return getCategoryImage(category);
};

function PaymentSuccess({ bookingData, onGoToDashboard, onBackHome }) {
  // Save the booking QR token for the dashboard.
  // sessionStorage keeps it available in the same browser tab.
  useEffect(() => {
    if (!bookingData) return;

    const payment = bookingData.payment || bookingData.paymentResponse || {};

    const booking = bookingData.booking || {};

    const bookingId = payment.bookingId ?? booking.id ?? bookingData.bookingId;

    const bookingStatus = payment.bookingStatus || booking.status || "UNKNOWN";

    const paymentStatus = payment.paymentStatus || "UNKNOWN";

    const tickets = Array.isArray(payment.tickets) ? payment.tickets : [];

    const bookingQr = tickets[0];

    if (
      !bookingId ||
      !bookingQr?.qrToken ||
      paymentStatus !== "SUCCESS" ||
      bookingStatus !== "CONFIRMED"
    ) {
      return;
    }

    const qrStorageKey = `eventsphere-booking-qr-${bookingId}`;

    const qrData = {
      bookingId: String(bookingId),
      qrToken: bookingQr.qrToken,
      status: bookingQr.status || "ACTIVE",
      quantity: Number(bookingData.quantity || booking.quantity || 0),
      eventId: bookingData.event?.id ?? booking.eventId ?? null,
      savedAt: new Date().toISOString(),
    };

    try {
      sessionStorage.setItem(qrStorageKey, JSON.stringify(qrData));
    } catch (error) {
      console.error("Unable to save booking QR:", error);
    }
  }, [bookingData]);

  if (!bookingData?.event) return null;

  const { event, quantity, booking } = bookingData;

  const payment = bookingData.payment || bookingData.paymentResponse || {};

  // Backend returns one QR ticket for the entire booking.
  const qrTickets = Array.isArray(payment.tickets) ? payment.tickets : [];

  const bookingQr = qrTickets[0];

  const bookingId = payment.bookingId ?? booking?.id ?? bookingData.bookingId;

  const totalAmount = Number(
    payment.amount ??
      booking?.totalAmount ??
      bookingData.totalAmount ??
      bookingData.amount ??
      Number(event.ticketPrice || 0) * quantity,
  );

  const paymentStatus = payment.paymentStatus || "UNKNOWN";

  const bookingStatus = payment.bookingStatus || booking?.status || "UNKNOWN";

  const emailSent = payment.emailSent === true;

  const isConfirmed =
    paymentStatus === "SUCCESS" && bookingStatus === "CONFIRMED";

  const categoryName =
    event.categoryName ||
    event.category?.name ||
    (typeof event.category === "string" ? event.category : "Event");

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

  const formatTime = (date) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return null;

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleImageError = (imageEvent) => {
    const imageElement = imageEvent.currentTarget;

    if (imageElement.dataset.fallbackApplied === "true") return;

    imageElement.dataset.fallbackApplied = "true";
    imageElement.src = getCategoryImage(categoryName);
  };

  const venue = event.venue || event.location;
  const eventTime = formatTime(event.startDateTime);

  return (
    <section className="payment-result-page">
      <div className="payment-result-container">
        {/* CONFIRMATION HEADER */}

        <header className="result-header">
          <div
            className={`success-animation ${
              !isConfirmed ? "failure-animation" : ""
            }`}
          >
            <div className="success-circle">
              <span>{isConfirmed ? "✓" : "!"}</span>
            </div>
          </div>

          <span className="result-eyebrow">EVENTSPHERE BOOKING</span>

          <h1>
            {isConfirmed ?
              <>
                Your Booking Is <span>Confirmed!</span>
              </>
            : <>
                Payment <span>Status</span>
              </>
            }
          </h1>

          <p className="result-message">
            {isConfirmed ?
              "Congratulations! Your payment was successful. Your booking QR code is ready."
            : "Your booking could not be confirmed. Please check your payment status or contact support."
            }
          </p>

          <div
            className={`success-status ${
              isConfirmed ? "status-success" : "status-failure"
            }`}
          >
            <span className="status-dot" />
            {isConfirmed ? "Payment Successful" : `Payment: ${paymentStatus}`}
          </div>
        </header>

        {/* DIGITAL TICKET */}

        <section className="digital-ticket">
          <div className="ticket-image">
            <img
              src={eventImage}
              alt={event.title}
              onError={handleImageError}
            />

            <div className="ticket-image-overlay">
              <span>EVENTSPHERE EXPERIENCE</span>
              <h2>{event.title}</h2>
              <p>{categoryName}</p>
            </div>
          </div>

          <div className="ticket-information">
            <div className="ticket-booking-id">
              <span className="ticket-icon">◆</span>

              <div>
                <small>BOOKING ID</small>
                <strong>{bookingId ? `#${bookingId}` : "Not available"}</strong>
              </div>
            </div>

            <h2>{event.title}</h2>

            <div className="ticket-detail-row">
              <span className="ticket-detail-icon">▦</span>

              <div>
                <small>EVENT DATE</small>
                <strong>{formatDate(event.startDateTime)}</strong>
              </div>
            </div>

            {eventTime && (
              <div className="ticket-detail-row">
                <span className="ticket-detail-icon">◷</span>

                <div>
                  <small>STARTING TIME</small>
                  <strong>{eventTime}</strong>
                </div>
              </div>
            )}

            {venue && (
              <div className="ticket-detail-row">
                <span className="ticket-detail-icon">⌖</span>

                <div>
                  <small>VENUE</small>
                  <strong>{venue}</strong>
                </div>
              </div>
            )}

            <div className="ticket-bottom">
              <div>
                <small>TICKETS BOOKED</small>
                <strong>{quantity}</strong>
              </div>

              <div>
                <small>BOOKING STATUS</small>

                <strong
                  className={isConfirmed ? "confirmed-text" : "pending-text"}
                >
                  {bookingStatus}
                </strong>
              </div>
            </div>
          </div>

          <div className="ticket-stub">
            <div className="ticket-stub-circle" />

            <div className="ticket-stub-content">
              <span>YOUR TICKET</span>
              <div className="ticket-stub-icon">🎟️</div>

              <strong>
                {quantity} {Number(quantity) === 1 ? "Ticket" : "Tickets"}
              </strong>

              <small>One QR code for your entire booking.</small>
            </div>

            <div className="ticket-stub-circle bottom-circle" />
          </div>
        </section>

        {/* SINGLE BOOKING QR CODE */}

        {isConfirmed && (
          <section className="qr-tickets-section">
            <div className="qr-tickets-heading">
              <span className="qr-heading-icon">▦</span>

              <div>
                <h2>Your Booking QR Code</h2>

                <p>
                  One QR code covers all {quantity}{" "}
                  {Number(quantity) === 1 ? "ticket" : "tickets"} in this
                  booking.
                </p>
              </div>
            </div>

            {bookingQr?.qrToken ?
              <div className="qr-tickets-grid">
                <div className="qr-ticket-card">
                  <div className="qr-ticket-top">
                    <span>EVENTSPHERE</span>
                    <span className="qr-ticket-number">BOOKING QR</span>
                  </div>

                  <div className="qr-code-wrapper">
                    <QRCodeSVG
                      value={bookingQr.qrToken}
                      size={220}
                      level="H"
                      includeMargin
                    />
                  </div>

                  <h3>{event.title}</h3>

                  <p className="qr-ticket-id">
                    Booking ID: #{bookingId || "N/A"}
                  </p>

                  <span className="qr-ticket-status">
                    {bookingQr.status || "ACTIVE"}
                  </span>

                  <div className="booking-qr-quantity">
                    <strong>
                      {quantity} {Number(quantity) === 1 ? "Ticket" : "Tickets"}
                    </strong>

                    <span>One QR code • One scan</span>
                  </div>

                  <p className="qr-ticket-instruction">
                    Show this QR code to the event organizer at the entrance.
                    One successful scan checks in all tickets in this booking.
                  </p>
                </div>
              </div>
            : <div className="qr-ticket-warning">
                Your booking is confirmed, but the booking QR code was not
                received. Please check your payment API response.
              </div>
            }
          </section>
        )}

        {/* SUMMARY AND NEXT STEPS */}

        <div className="result-information-grid">
          <section className="result-info-card">
            <div className="result-card-heading">
              <span className="result-heading-icon">▤</span>
              <h3>Booking Summary</h3>
            </div>

            <div className="summary-line">
              <span>Ticket Price × {quantity}</span>

              <strong>
                {formatPrice(
                  Number(event.ticketPrice || 0) * Number(quantity || 0),
                )}
              </strong>
            </div>

            <div className="summary-line">
              <span>Payment Status</span>

              <strong
                className={isConfirmed ? "confirmed-text" : "pending-text"}
              >
                {paymentStatus}
              </strong>
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>{formatPrice(totalAmount)}</strong>
            </div>

            {bookingId && (
              <div className="summary-booking-id">
                Booking Reference: <strong>#{bookingId}</strong>
              </div>
            )}
          </section>

          <section className="result-info-card next-steps-card">
            <div className="result-card-heading">
              <span className="result-heading-icon">ⓘ</span>
              <h3>What's Next?</h3>
            </div>

            <div className="next-step">
              <span>✉</span>

              <p>
                {emailSent ?
                  "Your confirmation email has been sent."
                : "Check your booking details in your dashboard."}
              </p>
            </div>

            <div className="next-step">
              <span>🎟</span>
              <p>Keep your single booking QR code ready when you arrive.</p>
            </div>

            <div className="next-step">
              <span>⌖</span>
              <p>Arrive at the venue before the event starts.</p>
            </div>
          </section>
        </div>

        {/* EMAIL NOTIFICATION */}

        {isConfirmed && (
          <div
            className={`result-email-status ${
              emailSent ? "email-success" : "email-warning"
            }`}
          >
            <span>{emailSent ? "✉" : "⚠"}</span>

            <div>
              <strong>
                {emailSent ?
                  "Confirmation Email Sent!"
                : "Email Could Not Be Sent"}
              </strong>

              <p>
                {emailSent ?
                  "Your booking confirmation email was successfully submitted to the email service."
                : "Your booking is confirmed, but the confirmation email could not be sent. Your booking remains valid."
                }
              </p>
            </div>
          </div>
        )}

        {/* PAYMENT DISCLAIMER */}

        <p className="result-demo-note">
          This payment was processed using EventSphere's simulated backend
          payment system. No real money was charged.
        </p>

        {/* ACTIONS */}

        <div className="result-actions">
          <button
            type="button"
            className="result-primary-btn"
            onClick={onGoToDashboard}
          >
            <span>▣</span> View My Bookings
          </button>

          <button
            type="button"
            className="result-secondary-btn"
            onClick={onBackHome}
          >
            <span>⌂</span> Go to Home
          </button>
        </div>

        {/* SUPPORT */}

        <div className="result-support">
          <div className="support-icon">◉</div>

          <div>
            <strong>Need Help?</strong>
            <p>Having trouble with your booking? Contact our support team.</p>
          </div>

          <span className="support-label">EVENTSPHERE SUPPORT</span>
        </div>
      </div>
    </section>
  );
}

export default PaymentSuccess;
