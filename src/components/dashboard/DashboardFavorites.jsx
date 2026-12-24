import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import "./DashboardFavorites.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop";

function readSavedFavorites() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("eventsphere-favorites") || "[]",
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function DashboardFavorites({ onViewEvent }) {
  const [favorites, setFavorites] = useState(readSavedFavorites);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("date");

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/events");
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load favorite events. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const removeFavorite = (eventId) => {
    const updatedFavorites = favorites.filter(
      (id) => String(id) !== String(eventId),
    );

    setFavorites(updatedFavorites);

    try {
      localStorage.setItem(
        "eventsphere-favorites",
        JSON.stringify(updatedFavorites),
      );
    } catch (err) {
      console.error("Unable to update saved favorites:", err);
    }
  };

  const favoriteEvents = useMemo(() => {
    return events.filter((event) =>
      favorites.some((id) => String(id) === String(event.id)),
    );
  }, [events, favorites]);

  const getCategory = (event) =>
    event.categoryName ||
    event.category?.name ||
    (typeof event.category === "string" ? event.category : "") ||
    "Other";

  const categories = useMemo(() => {
    return [...new Set(favoriteEvents.map(getCategory))].sort((a, b) =>
      a.localeCompare(b),
    );
  }, [favoriteEvents]);

  const filteredEvents = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    const result = favoriteEvents.filter((event) => {
      const category = getCategory(event);
      const matchesCategory =
        selectedCategory === "ALL" || category === selectedCategory;

      const searchableText = [
        event.title,
        event.venue,
        category,
        event.organizer,
        event.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(search);
    });

    return [...result].sort((a, b) => {
      if (sortBy === "price-low") {
        return Number(a.ticketPrice || 0) - Number(b.ticketPrice || 0);
      }

      if (sortBy === "price-high") {
        return Number(b.ticketPrice || 0) - Number(a.ticketPrice || 0);
      }

      if (sortBy === "name") {
        return (a.title || "").localeCompare(b.title || "");
      }

      // Upcoming events first; events without a date go last.
      const dateA =
        a.startDateTime ?
          new Date(a.startDateTime).getTime()
        : Number.MAX_SAFE_INTEGER;
      const dateB =
        b.startDateTime ?
          new Date(b.startDateTime).getTime()
        : Number.MAX_SAFE_INTEGER;

      return dateA - dateB;
    });
  }, [favoriteEvents, searchTerm, selectedCategory, sortBy]);

  const formatDate = (date) => {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "Time not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Time not available";
    }

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatPrice = (price) => {
    if (price == null || price === "") return "Price unavailable";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const getEventImage = (event) => {
    if (typeof event.imageUrl === "string" && event.imageUrl.trim()) {
      return event.imageUrl.trim();
    }

    if (typeof event.image === "string" && event.image.trim()) {
      return event.image.trim();
    }

    return fallbackImage;
  };

  const getEventStatus = (event) => {
    if (!event.startDateTime) return "Date unavailable";

    const start = new Date(event.startDateTime).getTime();

    if (Number.isNaN(start)) return "Date unavailable";

    const end =
      event.endDateTime ? new Date(event.endDateTime).getTime() : start;

    const now = Date.now();

    if (now < start) return "Upcoming";
    if (now <= end) return "In progress";

    return "Completed";
  };

  const getAvailability = (event) => {
    if (event.availableTickets == null) return null;

    const available = Number(event.availableTickets);

    if (!Number.isFinite(available)) return null;

    if (available <= 0) return "Sold out";

    return `${available} tickets available`;
  };

  return (
    <div className="dashboard-favorites">
      <div className="favorites-page-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR COLLECTION</span>
          <h1>My Favorites ♡</h1>
          <p>All the events you've saved in one place.</p>
        </div>

        <div className="favorites-count">
          <strong>{favoriteEvents.length}</strong>
          <span>Saved Events</span>
        </div>
      </div>

      {loading ?
        <div className="favorites-empty">
          <div className="favorites-loading-spinner" />
          <h2>Loading your favorites...</h2>
          <p>Please wait while we fetch your saved events.</p>
        </div>
      : error ?
        <div className="favorites-empty">
          <div className="favorites-empty-icon">!</div>
          <h2>Something went wrong</h2>
          <p>{error}</p>

          <button
            type="button"
            className="favorite-details-btn favorites-retry-btn"
            onClick={fetchEvents}
          >
            Try Again →
          </button>
        </div>
      : favoriteEvents.length === 0 ?
        <div className="favorites-empty">
          <div className="favorites-empty-icon">♡</div>
          <h2>No favorites yet</h2>
          <p>
            You haven't saved any events yet. Explore events and tap the heart
            icon to add your favorites here.
          </p>
        </div>
      : <>
          <div className="favorites-summary-row">
            <div className="favorites-summary-item">
              <span className="favorites-summary-icon">♡</span>
              <div>
                <strong>{favoriteEvents.length}</strong>
                <small>Total saved events</small>
              </div>
            </div>

            <div className="favorites-summary-item">
              <span className="favorites-summary-icon">↗</span>
              <div>
                <strong>
                  {
                    favoriteEvents.filter(
                      (event) => getEventStatus(event) === "Upcoming",
                    ).length
                  }
                </strong>
                <small>Upcoming events</small>
              </div>
            </div>
          </div>

          <div className="favorites-toolbar">
            <div className="favorites-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events, venues..."
                aria-label="Search favorite events"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="favorites-filter-group">
              <label htmlFor="favorites-category">Category</label>
              <select
                id="favorites-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="favorites-filter-group">
              <label htmlFor="favorites-sort">Sort by</label>
              <select
                id="favorites-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="date">Event Date</option>
                <option value="name">Event Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="favorites-results-heading">
            <h2>Saved Events</h2>
            <span>
              Showing {filteredEvents.length} of {favoriteEvents.length}
            </span>
          </div>

          {filteredEvents.length === 0 ?
            <div className="favorites-empty favorites-no-results">
              <div className="favorites-empty-icon">⌕</div>
              <h2>No matching events</h2>
              <p>Try another search term or change your category filter.</p>
              <button
                type="button"
                className="favorite-details-btn favorites-retry-btn"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("ALL");
                }}
              >
                Clear Filters
              </button>
            </div>
          : <div className="favorites-grid">
              {filteredEvents.map((event) => {
                const category = getCategory(event);
                const status = getEventStatus(event);
                const availability = getAvailability(event);

                return (
                  <article className="favorite-event-card" key={event.id}>
                    <div className="favorite-event-image">
                      <img
                        src={getEventImage(event)}
                        alt={event.title || "Event"}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackImage;
                        }}
                      />

                      <span className="favorite-event-category">
                        {category}
                      </span>

                      <button
                        type="button"
                        className="favorite-remove-btn"
                        onClick={() => removeFavorite(event.id)}
                        aria-label={`Remove ${event.title || "event"} from favorites`}
                        title="Remove from favorites"
                      >
                        ♥
                      </button>

                      <span
                        className={`favorite-event-status ${
                          status === "Completed" ? "is-completed"
                          : status === "In progress" ? "is-live"
                          : ""
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="favorite-event-content">
                      <h2>{event.title || "Untitled Event"}</h2>

                      <div className="favorite-event-meta">
                        <p>
                          <span aria-hidden="true">📅</span>
                          <span>{formatDate(event.startDateTime)}</span>
                        </p>

                        <p>
                          <span aria-hidden="true">◷</span>
                          <span>{formatTime(event.startDateTime)}</span>
                        </p>

                        <p>
                          <span aria-hidden="true">📍</span>
                          <span>{event.venue || "Venue not available"}</span>
                        </p>

                        {event.organizer && (
                          <p>
                            <span aria-hidden="true">♙</span>
                            <span>By {event.organizer}</span>
                          </p>
                        )}
                      </div>

                      {availability && (
                        <div
                          className={`favorite-availability ${
                            availability === "Sold out" ? "is-sold-out" : ""
                          }`}
                        >
                          <span />
                          {availability}
                        </div>
                      )}

                      <div className="favorite-event-footer">
                        <div>
                          <small>Ticket price</small>
                          <strong>{formatPrice(event.ticketPrice)}</strong>
                        </div>

                        <span>♥ Saved</span>
                      </div>

                      <button
                        type="button"
                        className="favorite-details-btn"
                        onClick={() => onViewEvent?.(event)}
                      >
                        View Details & Book →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          }
        </>
      }
    </div>
  );
}

export default DashboardFavorites;
