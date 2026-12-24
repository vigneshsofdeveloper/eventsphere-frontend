import { useEffect, useState, useMemo } from "react";
import EventCard from "./EventCard";
import api from "../../api/axiosConfig";
import "./EventsSection.css";

function getVisibleCount() {
  if (window.innerWidth <= 600) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

// Category images
const categoryImages = {
  music: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700",
  sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=700",
  technology:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700",
  business:
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=700",
  education:
    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=700",
  art: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700",
  gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=700",
  food: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700",
  general: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=700",
};

// Get category name
function getEventCategory(event) {
  return (event.categoryName || event.category?.name || "").trim();
}

// Select category image
function getCategoryImage(category) {
  const key = category.toLowerCase();

  if (
    key.includes("sport") ||
    key.includes("cricket") ||
    key.includes("football") ||
    key.includes("tennis")
  ) {
    return categoryImages.sports;
  }

  if (key.includes("music") || key.includes("concert")) {
    return categoryImages.music;
  }

  if (key.includes("tech") || key.includes("software")) {
    return categoryImages.technology;
  }

  if (key.includes("business")) {
    return categoryImages.business;
  }

  if (key.includes("education")) {
    return categoryImages.education;
  }

  if (key.includes("art") || key.includes("culture")) {
    return categoryImages.art;
  }

  if (key.includes("gaming") || key.includes("esport")) {
    return categoryImages.gaming;
  }

  if (key.includes("food") || key.includes("lifestyle")) {
    return categoryImages.food;
  }

  return categoryImages.general;
}

function EventsSection({ onViewEvent }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [visibleCount, setVisibleCount] = useState(getVisibleCount);
  const [activeIndex, setActiveIndex] = useState(getVisibleCount);
  const [paused, setPaused] = useState(false);
  const [animate, setAnimate] = useState(true);
  const [touchStart, setTouchStart] = useState(null);

  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("eventsphere-favorites");
      const parsed = saved ? JSON.parse(saved) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Fetch events
  useEffect(() => {
    let cancelled = false;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/events");

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid event response from server.");
        }

        if (!cancelled) {
          setEvents(response.data);
        }
      } catch (err) {
        console.error("Event loading error:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load events. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    const handleFocus = () => {
      fetchEvents();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchEvents();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Save favorites
  useEffect(() => {
    localStorage.setItem("eventsphere-favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Toggle favorite
  const toggleFavorite = (eventId) => {
    setFavorites((current) =>
      current.includes(eventId) ?
        current.filter((id) => id !== eventId)
      : [...current, eventId],
    );
  };

  // Dynamic categories
  const availableCategories = useMemo(() => {
    const categoryMap = new Map();

    events.forEach((event) => {
      const category = getEventCategory(event);

      if (category) {
        categoryMap.set(category.toLowerCase(), category);
      }
    });

    return Array.from(categoryMap.values()).sort((a, b) => a.localeCompare(b));
  }, [events]);

  // Filter events
  const displayedEvents = useMemo(() => {
    return events.filter((event) => {
      const category = getEventCategory(event);

      const matchesCategory =
        selectedCategory === "all" ||
        category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesFavorites = !showFavorites || favorites.includes(event.id);

      return matchesCategory && matchesFavorites;
    });
  }, [events, selectedCategory, showFavorites, favorites]);

  // Category event count
  const getCategoryCount = (category) => {
    return events.filter(
      (event) =>
        getEventCategory(event).toLowerCase() === category.toLowerCase(),
    ).length;
  };

  const currentVisibleCount = Math.min(
    visibleCount,
    Math.max(displayedEvents.length, 1),
  );

  const extendedEvents =
    displayedEvents.length > 0 ?
      [
        ...displayedEvents.slice(-currentVisibleCount),
        ...displayedEvents,
        ...displayedEvents.slice(0, currentVisibleCount),
      ]
    : [];

  const originalIndex =
    displayedEvents.length > 0 ?
      (activeIndex - currentVisibleCount + displayedEvents.length) %
      displayedEvents.length
    : 0;

  // Reset carousel when filters or screen size change
  useEffect(() => {
    setAnimate(false);
    setActiveIndex(currentVisibleCount);
  }, [
    showFavorites,
    selectedCategory,
    visibleCount,
    currentVisibleCount,
    favorites,
  ]);

  // Responsive carousel
  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleCount());
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Enable animation after reset
  useEffect(() => {
    if (!animate) {
      const frame = requestAnimationFrame(() => {
        setAnimate(true);
      });

      return () => cancelAnimationFrame(frame);
    }
  }, [animate]);

  // Automatic carousel movement
  useEffect(() => {
    if (paused || displayedEvents.length <= currentVisibleCount) {
      return;
    }

    const interval = setInterval(() => {
      setActiveIndex((current) => current + 1);
      setAnimate(true);
    }, 3000);

    return () => clearInterval(interval);
  }, [paused, currentVisibleCount, displayedEvents.length]);

  // Infinite carousel transition
  const handleTransitionEnd = () => {
    if (activeIndex >= displayedEvents.length + currentVisibleCount) {
      setAnimate(false);
      setActiveIndex(currentVisibleCount);
    } else if (activeIndex < currentVisibleCount) {
      setAnimate(false);
      setActiveIndex(displayedEvents.length + currentVisibleCount - 1);
    }
  };

  const nextSlide = () => {
    if (displayedEvents.length <= currentVisibleCount) return;

    setAnimate(true);
    setActiveIndex((current) => current + 1);
  };

  const previousSlide = () => {
    if (displayedEvents.length <= currentVisibleCount) return;

    setAnimate(true);
    setActiveIndex((current) => current - 1);
  };

  // Mobile swipe support
  const handleTouchStart = (event) => {
    setTouchStart(event.touches[0].clientX);
  };

  const handleTouchEnd = (event) => {
    if (touchStart === null) return;

    const difference = touchStart - event.changedTouches[0].clientX;

    if (difference > 50) nextSlide();
    if (difference < -50) previousSlide();

    setTouchStart(null);
  };

  // Select category
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setShowFavorites(false);
  };

  return (
    <section className="featured-events-section" id="events">
      {/* SECTION HEADING */}
      <div className="featured-events-heading">
        <span className="featured-events-tag">✦ DISCOVER EXPERIENCES</span>

        <h2>
          Explore Popular <span>Events</span>
        </h2>

        <p>
          Find your next unforgettable experience. Discover events, meet people
          and create memories.
        </p>
      </div>

      {/* EXPLORE CATEGORIES */}
      {!loading && !error && events.length > 0 && (
        <div className="event-categories-section">
          <div className="event-categories-heading">
            <div>
              <span>FIND YOUR INTEREST</span>
              <h3>Explore Categories</h3>
            </div>

            <p>Discover experiences that match your passion.</p>
          </div>

          <div className="event-categories-grid">
            <button
              type="button"
              className={`event-category-card ${
                selectedCategory === "all" ? "active" : ""
              }`}
              onClick={() => handleCategorySelect("all")}
              aria-pressed={selectedCategory === "all"}
            >
              <img
                src={categoryImages.general}
                alt="All events"
                loading="lazy"
              />

              <span className="event-category-overlay" />

              <span className="event-category-content">
                <strong>All Events</strong>
                <small>
                  {events.length}{" "}
                  {events.length === 1 ? "experience" : "experiences"}
                </small>
              </span>
            </button>

            {availableCategories.map((category) => {
              const count = getCategoryCount(category);

              const isActive =
                selectedCategory.toLowerCase() === category.toLowerCase();

              return (
                <button
                  type="button"
                  key={category}
                  className={`event-category-card ${isActive ? "active" : ""}`}
                  onClick={() => handleCategorySelect(category)}
                  aria-pressed={isActive}
                >
                  <img
                    src={getCategoryImage(category)}
                    alt={`${category} events`}
                    loading="lazy"
                  />

                  <span className="event-category-overlay" />

                  <span className="event-category-content">
                    <strong>{category}</strong>
                    <small>
                      {count} {count === 1 ? "event" : "events"}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FAVORITES FILTER */}
      <div className="events-filter">
        <button
          type="button"
          className={!showFavorites ? "active" : ""}
          onClick={() => setShowFavorites(false)}
        >
          All Events
        </button>

        <button
          type="button"
          className={showFavorites ? "active" : ""}
          onClick={() => setShowFavorites(true)}
        >
          ♥ My Favorites ({favorites.length})
        </button>
      </div>

      {/* LOADING */}
      {loading ?
        <div className="favorites-empty">
          <h3>Loading events...</h3>
          <p>Discovering experiences for you.</p>
        </div>
      : error ?
        <div className="favorites-empty">
          <h3>Unable to load events</h3>
          <p>{error}</p>

          <button type="button" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      : displayedEvents.length === 0 ?
        <div className="favorites-empty">
          <span>♡</span>

          <h3>
            {showFavorites ?
              "No favorite events yet"
            : selectedCategory !== "all" ?
              `No ${selectedCategory} events available`
            : "No events available"}
          </h3>

          <p>
            {showFavorites ?
              "Explore events and tap the heart icon to save your favorites here."
            : selectedCategory !== "all" ?
              "Try another category to discover more experiences."
            : "Please check again later for upcoming events."}
          </p>

          {showFavorites ?
            <button type="button" onClick={() => setShowFavorites(false)}>
              Explore Events
            </button>
          : selectedCategory !== "all" ?
            <button type="button" onClick={() => setSelectedCategory("all")}>
              View All Events
            </button>
          : null}
        </div>
      : <div
          className="events-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false);
            }
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="events-window">
            <div
              className="events-track"
              onTransitionEnd={handleTransitionEnd}
              style={{
                "--visible-count": currentVisibleCount,
                transform: `translateX(-${
                  activeIndex * (100 / currentVisibleCount)
                }%)`,
                transition:
                  animate ?
                    "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)"
                  : "none",
              }}
            >
              {extendedEvents.map((event, index) => (
                <div className="events-slide" key={`${event.id}-${index}`}>
                  <EventCard
                    event={event}
                    isFavorite={favorites.includes(event.id)}
                    onToggleFavorite={() => toggleFavorite(event.id)}
                    onViewDetails={onViewEvent}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* CAROUSEL CONTROLS */}
          {displayedEvents.length > currentVisibleCount && (
            <div className="carousel-controls">
              <button
                type="button"
                className="carousel-arrow"
                onClick={previousSlide}
                aria-label="Previous events"
              >
                ←
              </button>

              <div className="carousel-dots">
                {displayedEvents.map((event, index) => (
                  <button
                    key={event.id}
                    type="button"
                    className={`carousel-dot ${
                      originalIndex === index ? "active" : ""
                    }`}
                    onClick={() => {
                      setAnimate(true);
                      setActiveIndex(currentVisibleCount + index);
                    }}
                    aria-label={`Show ${event.title}`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="carousel-arrow"
                onClick={nextSlide}
                aria-label="Next events"
              >
                →
              </button>
            </div>
          )}
        </div>
      }
    </section>
  );
}

export default EventsSection;
