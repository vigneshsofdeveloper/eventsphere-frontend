import { useEffect, useState } from "react";
import "./DashboardNotifications.css";

function DashboardNotifications({
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  // Close dropdown when Escape is pressed.
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      onMarkAsRead?.(notification.id);
    }
  };

  return (
    <div className="dashboard-notifications">
      {/* Notification bell */}
      <button
        type="button"
        className="notification-bell-btn"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="dashboard-notification-panel"
      >
        <span className="notification-bell-icon" aria-hidden="true">
          🔔
        </span>

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <button
            type="button"
            className="notification-backdrop"
            onClick={() => setIsOpen(false)}
            aria-label="Close notification panel"
            tabIndex={-1}
          />

          {/* Notification panel */}
          <div
            className="notification-panel"
            id="dashboard-notification-panel"
            role="dialog"
            aria-label="Notifications"
          >
            {/* Header */}
            <div className="notification-panel-header">
              <div className="notification-heading">
                <h3>Notifications</h3>
                <p>
                  {unreadCount} unread{" "}
                  {unreadCount === 1 ? "notification" : "notifications"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="notification-close-btn"
              >
                ×
              </button>
            </div>

            {/* Actions */}
            <div className="notification-actions">
              <button
                type="button"
                onClick={() => onMarkAllAsRead?.()}
                disabled={unreadCount === 0}
              >
                Mark all as read
              </button>

              <button
                type="button"
                onClick={() => onClearAll?.()}
                disabled={notifications.length === 0}
              >
                Clear all
              </button>
            </div>

            {/* Notification list */}
            <div className="notification-list" aria-live="polite">
              {notifications.length === 0 ?
                <div className="notification-empty">
                  <span aria-hidden="true">🔔</span>
                  <h4>All caught up!</h4>
                  <p>You have no notifications at the moment.</p>
                </div>
              : notifications.map((notification) => (
                  <button
                    type="button"
                    key={notification.id}
                    className={`notification-item ${
                      notification.read ? "read" : "unread"
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                    aria-label={`${notification.title || "Notification"}. ${
                      notification.read ? "Read" : "Unread"
                    }`}
                  >
                    <span className="notification-item-icon">
                      {notification.icon || "🔔"}
                    </span>

                    <span className="notification-item-content">
                      <strong>{notification.title || "Notification"}</strong>

                      <span>
                        {notification.message || "You have a new notification."}
                      </span>

                      <small>{notification.time || "Recently"}</small>
                    </span>

                    {!notification.read && (
                      <span
                        className="notification-unread-dot"
                        aria-label="Unread"
                      />
                    )}
                  </button>
                ))
              }
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardNotifications;
