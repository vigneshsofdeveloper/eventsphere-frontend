import { useState } from "react";
import "./Dashboard.css";

import DashboardSidebar from "./DashboardSidebar";
import DashboardOverview from "./DashboardOverview";
import DashboardBookings from "./DashboardBookings";
import DashboardFavorites from "./DashboardFavorites";
import DashboardProfile from "./DashboardProfile";
import DashboardNotifications from "./DashboardNotifications";
import DashboardNotificationsPage from "./DashboardNotificationsPage";

import FinancialDashboard from "../finance/FinancialDashboard";
import AdminUserManagement from "./AdminUserManagement";
import AdminEventManagement from "./AdminEventManagement";
import AdminBookingManagement from "./AdminBookingManagement";

import OrganizerEventBookings from "./OrganizerEventBookings";
import OrganizerMyEvents from "./OrganizerMyEvents";

const defaultNotifications = [
  {
    id: 1,
    title: "Booking Confirmed",
    message: "Your Neon Music Festival booking is confirmed.",
    time: "2 hours ago",
    icon: "🎟️",
    read: false,
  },
  {
    id: 2,
    title: "Upcoming Event",
    message: "Future Tech Summit is coming soon. Get ready!",
    time: "Yesterday",
    icon: "🚀",
    read: false,
  },
  {
    id: 3,
    title: "Welcome to EventSphere",
    message: "Discover exciting events and create memories.",
    time: "2 days ago",
    icon: "✦",
    read: true,
  },
];

function getSavedNotifications() {
  try {
    const saved = localStorage.getItem("eventsphere-notifications");

    if (saved === null) {
      return defaultNotifications;
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : defaultNotifications;
  } catch {
    return defaultNotifications;
  }
}

function Dashboard({ onLogout, onNavigate, onViewEvent, onResumeBooking }) {
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // GET LOGGED-IN USER ROLE
  const [userRole] = useState(() =>
    (localStorage.getItem("eventsphere-role") || "")
      .toUpperCase()
      .replace(/^ROLE_/, ""),
  );

  const canAccessFinance = userRole === "ADMIN" || userRole === "ORGANIZER";

  const isAdmin = userRole === "ADMIN";
  const isCustomer = userRole === "CUSTOMER";
  const isOrganizer = userRole === "ORGANIZER";

  // USER NAME
  const [userName, setUserName] = useState(() => {
    try {
      const savedProfile = localStorage.getItem("eventsphere-profile");

      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        return profile.name || "User";
      }

      return "User";
    } catch {
      return "User";
    }
  });

  // SHARED NOTIFICATION STATE
  const [notifications, setNotifications] = useState(getSavedNotifications);

  const updateNotifications = (updatedNotifications) => {
    setNotifications(updatedNotifications);

    try {
      localStorage.setItem(
        "eventsphere-notifications",
        JSON.stringify(updatedNotifications),
      );
    } catch (error) {
      console.error("Unable to save notifications:", error);
    }
  };

  const handleMarkAsRead = (id) => {
    const updated = notifications.map((item) =>
      item.id === id ? { ...item, read: true } : item,
    );

    updateNotifications(updated);
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map((item) => ({
      ...item,
      read: true,
    }));

    updateNotifications(updated);
  };

  const handleClearAll = () => {
    updateNotifications([]);
  };

  const handleProfileUpdate = (updatedName) => {
    setUserName(updatedName || "User");
  };

  // DASHBOARD INTERNAL NAVIGATION
  const handleSectionChange = (section) => {
    // Finance: Admin and Organizer only
    if (section === "finance" && !canAccessFinance) {
      return;
    }

    // Admin-only sections
    if (["users", "events", "adminBookings"].includes(section) && !isAdmin) {
      return;
    }

    // Organizer-only sections
    if (["myEvents", "eventBookings"].includes(section) && !isOrganizer) {
      return;
    }

    // Customer-only sections
    if (["bookings", "favorites"].includes(section) && !isCustomer) {
      return;
    }

    setActiveSection(section);
    setSidebarOpen(false);
  };

  // RENDER DASHBOARD CONTENT
  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <DashboardOverview
            userName={userName}
            onNavigate={handleSectionChange}
            onResumeBooking={onResumeBooking}
          />
        );

      // CUSTOMER SECTIONS
      case "bookings":
        return isCustomer ? <DashboardBookings /> : null;

      case "favorites":
        return isCustomer ?
            <DashboardFavorites onViewEvent={onViewEvent} />
          : null;

      // ADMIN USER MANAGEMENT
      case "users":
        return isAdmin ? <AdminUserManagement /> : null;

      // ADMIN EVENT MANAGEMENT
      case "events":
        return isAdmin ? <AdminEventManagement /> : null;

      // ADMIN BOOKING MANAGEMENT
      case "adminBookings":
        return isAdmin ? <AdminBookingManagement /> : null;

      // ORGANIZER MY EVENTS
      case "myEvents":
        return isOrganizer ? <OrganizerMyEvents /> : null;

      // ORGANIZER EVENT BOOKINGS
      case "eventBookings":
        return isOrganizer ? <OrganizerEventBookings /> : null;

      // PROFILE
      case "profile":
        return <DashboardProfile onProfileUpdate={handleProfileUpdate} />;

      // NOTIFICATIONS
      case "notifications":
        return (
          <DashboardNotificationsPage
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onClearAll={handleClearAll}
          />
        );

      // FINANCIAL MANAGEMENT
      case "finance":
        return canAccessFinance ? <FinancialDashboard /> : null;

      default:
        return (
          <DashboardOverview
            userName={userName}
            onNavigate={handleSectionChange}
            onResumeBooking={onResumeBooking}
          />
        );
    }
  };

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <DashboardSidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
        userName={userName}
        userRole={userRole}
      />

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">
        {/* TOP NAVIGATION */}
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
          >
            ☰
          </button>

          <div className="dashboard-topbar-title">
            <span>EVENTSPHERE</span>
            <strong>My Dashboard</strong>
          </div>

          <div className="dashboard-topbar-actions">
            <DashboardNotifications
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onClearAll={handleClearAll}
            />

            <button
              type="button"
              className="dashboard-explore-btn"
              onClick={() => onNavigate("events")}
            >
              Explore Events <span>→</span>
            </button>
          </div>
        </header>

        {/* ACTIVE SECTION */}
        <div className="dashboard-content">{renderContent()}</div>
      </main>
    </div>
  );
}

export default Dashboard;
