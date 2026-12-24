import "./DashboardSidebar.css";
import Logo from "../common/Logo";

function DashboardSidebar({
  activeSection,
  onSectionChange,
  isOpen,
  onClose,
  onLogout,
  userName,
  userRole,
}) {
  const normalizedRole = (userRole || "").toUpperCase().replace(/^ROLE_/, "");

  // ROLE-BASED MENU ITEMS
  const menuItems = [
    {
      id: "overview",
      icon: "⌂",
      label: "Overview",
    },

    // ADMIN MENU
    ...(normalizedRole === "ADMIN" ?
      [
        {
          id: "users",
          icon: "♙",
          label: "User Management",
        },
        {
          id: "events",
          icon: "▣",
          label: "Event Management",
        },
        {
          id: "adminBookings",
          icon: "🎟",
          label: "Booking Management",
        },
        {
          id: "finance",
          icon: "₹",
          label: "Financial Management",
        },
        {
          id: "notifications",
          icon: "♧",
          label: "Notifications",
        },
        {
          id: "profile",
          icon: "♙",
          label: "My Profile",
        },
      ]
    : []),

    // ORGANIZER MENU
    ...(normalizedRole === "ORGANIZER" ?
      [
        {
          id: "myEvents",
          icon: "▣",
          label: "My Events",
        },
        {
          id: "eventBookings",
          icon: "🎟",
          label: "Event Bookings",
        },
        {
          id: "finance",
          icon: "₹",
          label: "Financial Management",
        },
        {
          id: "notifications",
          icon: "♧",
          label: "Notifications",
        },
        {
          id: "profile",
          icon: "♙",
          label: "My Profile",
        },
      ]
    : []),

    // CUSTOMER MENU
    ...(normalizedRole === "CUSTOMER" ?
      [
        {
          id: "bookings",
          icon: "▣",
          label: "My Bookings",
        },
        {
          id: "favorites",
          icon: "♡",
          label: "My Favorites",
        },
        {
          id: "notifications",
          icon: "♧",
          label: "Notifications",
        },
        {
          id: "profile",
          icon: "♙",
          label: "My Profile",
        },
      ]
    : []),
  ];

  // USER INITIALS
  const initials = userName
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  // SIDEBAR NAVIGATION
  const handleClick = (section) => {
    onSectionChange(section);
    onClose();
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      <div
        className={`dashboard-sidebar-overlay ${isOpen ? "visible" : ""}`}
        onClick={onClose}
      />

      {/* SIDEBAR */}
      <aside className={`dashboard-sidebar ${isOpen ? "sidebar-open" : ""}`}>
        {/* BRAND */}
        <div className="dashboard-sidebar-brand">
          <Logo />

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* USER INFORMATION */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initials || "U"}</div>

          <div className="sidebar-user-info">
            <strong>Welcome {userName || "User"}</strong>

            <span>
              {normalizedRole === "ADMIN" ?
                "Administrator"
              : normalizedRole === "ORGANIZER" ?
                "Event Organizer"
              : normalizedRole === "CUSTOMER" ?
                "EventSphere Member"
              : "Member"}
            </span>
          </div>
        </div>

        {/* NAVIGATION MENU */}
        <div className="sidebar-menu">
          <span className="sidebar-menu-heading">
            {normalizedRole === "ADMIN" ?
              "ADMIN MENU"
            : normalizedRole === "ORGANIZER" ?
              "ORGANIZER MENU"
            : "MENU"}
          </span>

          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-menu-item ${
                activeSection === item.id ? "active" : ""
              }`}
              onClick={() => handleClick(item.id)}
            >
              <span className="sidebar-menu-icon">{item.icon}</span>

              <span>{item.label}</span>

              {activeSection === item.id && (
                <span className="sidebar-active-indicator" />
              )}
            </button>
          ))}
        </div>

        {/* BOTTOM SECTION */}
        <div className="sidebar-bottom">
          <div className="sidebar-help-card">
            <span>✦</span>

            <strong>
              {normalizedRole === "ADMIN" ?
                "Manage EventSphere"
              : normalizedRole === "ORGANIZER" ?
                "Grow your events"
              : "Need assistance?"}
            </strong>

            <p>
              {normalizedRole === "ADMIN" ?
                "Manage users, events and platform activity."
              : normalizedRole === "ORGANIZER" ?
                "Manage your events and track performance."
              : "We're here to help you enjoy every experience."}
            </p>
          </div>

          {/* LOGOUT */}
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default DashboardSidebar;
