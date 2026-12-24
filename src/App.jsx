import { useState } from "react";
import "./App.css";

// Homepage components
import FAQ from "./components/home/FAQ";
import HowItWorks from "./components/home/HowItWorks";
import WhyChooseUs from "./components/home/WhyChooseUs";
import Footer from "./components/home/Footer";

// Common components
import Navbar from "./components/navbar/Navbar";
import Hero from "./components/hero/Hero";

// Event components
import EventsSection from "./components/events/EventsSection";
import EventDetails from "./components/events/EventDetails";

// Booking component
import BookingDetails from "./components/booking/BookingDetails";

// Payment components
import PaymentPage from "./components/payment/PaymentPage";
import PaymentSuccess from "./components/payment/PaymentSuccess";
import PaymentFailed from "./components/payment/PaymentFailed";

// Dashboard
import Dashboard from "./components/dashboard/Dashboard";

// Authentication components
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import ForgotPassword from "./components/auth/ForgotPassword";

function App() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [currentPage, setCurrentPage] = useState("home");

  // Tracks whether payment was resumed from an existing dashboard booking
  const [isResumedBooking, setIsResumedBooking] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("eventsphere-token"),
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigation = (page) => {
    if (page === "events" || page === "about") {
      setCurrentPage("home");
      setSelectedEvent(null);
      setBookingData(null);
      setIsResumedBooking(false);

      setTimeout(() => {
        document.getElementById(page)?.scrollIntoView({
          behavior: "smooth",
        });
      }, 100);

      return;
    }

    setCurrentPage(page);
    setSelectedEvent(null);
    setBookingData(null);
    setIsResumedBooking(false);
    scrollToTop();
  };

  // Successful login
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    handleNavigation("dashboard");
  };

  // Open selected event details
  const handleViewEvent = (event) => {
    if (!event) return;

    setSelectedEvent(event);
    setBookingData(null);
    setIsResumedBooking(false);
    setCurrentPage("details");
    scrollToTop();
  };

  const handleBackToEvents = () => {
    setSelectedEvent(null);
    setBookingData(null);
    setIsResumedBooking(false);
    setCurrentPage("home");

    setTimeout(() => {
      document.getElementById("events")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  // Booking
  const handleBookTickets = (event, quantity) => {
    setSelectedEvent(event);
    setBookingData({ event, quantity });
    setIsResumedBooking(false);
    setCurrentPage("booking");
    scrollToTop();
  };

  const handleBackToEventDetails = () => {
    setCurrentPage("details");
    scrollToTop();
  };

  // Continue to payment from normal booking flow
  const handleContinueToPayment = (data) => {
    setBookingData(data);
    setIsResumedBooking(false);
    setCurrentPage("payment");
    scrollToTop();
  };

  // Back from payment
  const handleBackToBooking = () => {
    if (isResumedBooking && selectedEvent) {
      setCurrentPage("details");
    } else {
      setCurrentPage("booking");
    }

    scrollToTop();
  };

  // Resume an existing pending booking from Dashboard
  const handleResumeBooking = (booking, event) => {
    if (!booking || !event) return;

    setSelectedEvent(event);

    setBookingData({
      event,
      quantity: Number(booking.quantity),
      booking,
      bookingId: booking.id,
      totalAmount: Number(booking.totalAmount),
    });

    setIsResumedBooking(true);
    setCurrentPage("payment");
    scrollToTop();
  };

  // Save booking and email notifications
  const savePaymentNotifications = (data) => {
    try {
      const storedNotifications = JSON.parse(
        localStorage.getItem("eventsphere-notifications") || "[]",
      );

      const existingNotifications =
        Array.isArray(storedNotifications) ? storedNotifications : [];

      const payment = data.payment || data.paymentResponse || {};

      const eventTitle =
        data.event?.title || data.booking?.event?.title || "your event";

      const bookingId =
        payment.bookingId ?? data.bookingId ?? data.booking?.id ?? null;

      const quantity =
        data.quantity ??
        data.booking?.quantity ??
        data.booking?.ticketQuantity ??
        1;

      const amount = Number(
        payment.amount ??
          data.amount ??
          data.booking?.totalAmount ??
          data.booking?.totalPrice ??
          0,
      );

      const now = new Date();

      const time = now.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const createdAt = now.toISOString();
      const notificationId = bookingId ?? now.getTime();

      const newNotifications = [
        {
          id: `booking-${notificationId}`,
          title: "Booking Confirmed",
          message: `Your booking for ${eventTitle} is confirmed. Booking ID: #${bookingId ?? "N/A"}. Tickets: ${quantity}. Total: ₹${amount.toLocaleString("en-IN")}.`,
          time,
          createdAt,
          icon: "🎟️",
          read: false,
          type: "BOOKING",
        },
      ];

      // Email notification
      if (payment.emailSent === true) {
        newNotifications.push({
          id: `email-${notificationId}`,
          title: "Confirmation Email Sent",
          message: `Your booking confirmation email for ${eventTitle} was submitted successfully.`,
          time,
          createdAt,
          icon: "📧",
          read: false,
          type: "EMAIL",
        });
      } else {
        newNotifications.push({
          id: `email-failed-${notificationId}`,
          title: "Confirmation Email Not Sent",
          message: `Your booking for ${eventTitle} is confirmed, but the confirmation email could not be sent.`,
          time,
          createdAt,
          icon: "⚠️",
          read: false,
          type: "EMAIL_FAILED",
        });
      }

      // Prevent duplicate notifications
      const existingIds = new Set(
        existingNotifications.map((notification) => notification.id),
      );

      const freshNotifications = newNotifications.filter(
        (notification) => !existingIds.has(notification.id),
      );

      // Preserve existing login notifications
      const updatedNotifications = [
        ...freshNotifications,
        ...existingNotifications,
      ];

      localStorage.setItem(
        "eventsphere-notifications",
        JSON.stringify(updatedNotifications),
      );
    } catch (error) {
      console.error("Unable to save payment notifications:", error);
    }
  };

  // Successful payment
  const handlePaymentComplete = (data) => {
    savePaymentNotifications(data);

    setBookingData(data);
    setIsResumedBooking(false);
    setCurrentPage("payment-success");
    scrollToTop();
  };

  // Failed payment
  const handlePaymentFailed = (data) => {
    setBookingData(data);
    setCurrentPage("payment-failed");
    scrollToTop();
  };

  const handleRetryPayment = () => {
    setCurrentPage("payment");
    scrollToTop();
  };

  const handleBackHome = () => {
    setBookingData(null);
    setSelectedEvent(null);
    setIsResumedBooking(false);
    setCurrentPage("home");
    scrollToTop();
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("eventsphere-token");
    localStorage.removeItem("eventsphere-email");

    setIsLoggedIn(false);
    setBookingData(null);
    setSelectedEvent(null);
    setIsResumedBooking(false);
    setCurrentPage("home");

    scrollToTop();
  };

  return (
    <div className="app">
      {/* NAVBAR */}
      {currentPage !== "dashboard" && (
        <Navbar onNavigate={handleNavigation} isLoggedIn={isLoggedIn} />
      )}

      {/* LOGIN */}
      {currentPage === "login" && (
        <Login
          onSwitchToRegister={() => handleNavigation("register")}
          onForgotPassword={() => handleNavigation("forgot-password")}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* REGISTER */}
      {currentPage === "register" && (
        <Register onSwitchToLogin={() => handleNavigation("login")} />
      )}

      {/* FORGOT PASSWORD */}
      {currentPage === "forgot-password" && (
        <ForgotPassword onBackToLogin={() => handleNavigation("login")} />
      )}

      {/* DASHBOARD */}
      {currentPage === "dashboard" && (
        <Dashboard
          onLogout={handleLogout}
          onNavigate={handleNavigation}
          onViewEvent={handleViewEvent}
          onResumeBooking={handleResumeBooking}
        />
      )}

      {/* EVENT DETAILS */}
      {currentPage === "details" && selectedEvent && (
        <EventDetails
          event={selectedEvent}
          onBack={handleBackToEvents}
          onBookTickets={handleBookTickets}
        />
      )}

      {/* BOOKING */}
      {currentPage === "booking" && bookingData && (
        <BookingDetails
          bookingData={bookingData}
          onBack={handleBackToEventDetails}
          onContinue={handleContinueToPayment}
        />
      )}

      {/* PAYMENT */}
      {currentPage === "payment" && bookingData && (
        <PaymentPage
          bookingData={bookingData}
          onBack={handleBackToBooking}
          onPaymentComplete={handlePaymentComplete}
          onPaymentFailed={handlePaymentFailed}
        />
      )}

      {/* PAYMENT SUCCESS */}
      {currentPage === "payment-success" && bookingData && (
        <PaymentSuccess
          bookingData={bookingData}
          onGoToDashboard={() => handleNavigation("dashboard")}
          onBackHome={handleBackHome}
        />
      )}

      {/* PAYMENT FAILED */}
      {currentPage === "payment-failed" && (
        <PaymentFailed
          bookingData={bookingData}
          onRetryPayment={handleRetryPayment}
          onBackHome={handleBackHome}
        />
      )}

      {/* HOMEPAGE */}
      {currentPage === "home" && (
        <>
          <Hero />

          {/* FEATURED EVENTS AND CATEGORIES */}
          <EventsSection onViewEvent={handleViewEvent} />

          {/* HOW EVENTSPHERE WORKS */}
          <HowItWorks />

          {/* WHY CHOOSE EVENTSPHERE */}
          <WhyChooseUs />

          {/* FREQUENTLY ASKED QUESTIONS */}
          <FAQ />

          {/* PREMIUM FOOTER */}
          <Footer onNavigate={handleNavigation} />
        </>
      )}
    </div>
  );
}

export default App;
