
import "./DashboardNotificationsPage.css";

function DashboardNotificationsPage({
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
}) {
  const unreadCount = notifications.filter(
    (item) => !item.read,
  ).length;

  return (
    <div className="notifications-page">
      {/* Page heading */}
      <div className="notifications-page-heading">
        <div className="notifications-page-heading-content">
          <span className="dashboard-eyebrow">STAY UPDATED</span>

          <h1>Notifications</h1>

          <p>
            Important updates about your EventSphere activities.
          </p>
        </div>

        <div
          className="notifications-page-count"
          aria-label={`${unreadCount} unread notifications`}
        >
          <strong>{unreadCount}</strong>
          <span>Unread</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="notifications-page-toolbar">
        <div className="notifications-toolbar-info">
          <strong>All Notifications</strong>
          <span>
            {notifications.length}{" "}
            {notifications.length === 1 ? "notification" : "notifications"}
          </span>
        </div>

        <div className="notifications-toolbar-actions">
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
      </div>

      {/* Notification list */}
      <div className="notifications-page-list" aria-live="polite">
        {notifications.length === 0 ? (
          <div className="notifications-page-empty">
            <span aria-hidden="true">🔔</span>

            <h2>You're all caught up!</h2>

            <p>
              You don't have any notifications right now.
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <article
              key={item.id}
              className={`notifications-page-card ${
                item.read ? "read" : "unread"
              }`}
            >
              {/* Icon */}
              <div className="notifications-page-icon" aria-hidden="true">
                {item.icon || "🔔"}
              </div>

              {/* Details */}
              <div className="notifications-page-details">
                <div className="notifications-page-title">
                  <h3>{item.title || "Notification"}</h3>

                  {!item.read && (
                    <span className="notifications-new-label">
                      NEW
                    </span>
                  )}
                </div>

                <p>
                  {item.message || "You have a new notification."}
                </p>

                <small>
                  {item.time || "Recently"}
                </small>
              </div>

              {/* Mark as read */}
              {!item.read && (
                <button
                  type="button"
                  className="notifications-mark-btn"
                  onClick={() => onMarkAsRead?.(item.id)}
                  aria-label={`Mark ${item.title || "notification"} as read`}
                >
                  Mark as read
                </button>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default DashboardNotificationsPage;
