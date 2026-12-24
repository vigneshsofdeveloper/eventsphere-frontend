import "./EventCard.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop";

const eventImages = {
  basketball:
    "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=900&auto=format&fit=crop",

  cricket:
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=900&auto=format&fit=crop",

  football:
    "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900&auto=format&fit=crop",

  badminton:
    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900&auto=format&fit=crop",

  tennis:
    "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=900&auto=format&fit=crop",

  volleyball:
    "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=900&auto=format&fit=crop",

  athletics:
    "https://images.unsplash.com/photo-1533561052604-c3beb6d55b8d?w=900&auto=format&fit=crop",

  esports:
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900&auto=format&fit=crop",

  technology:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&auto=format&fit=crop",

  music:
    "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900&auto=format&fit=crop",

  art: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&auto=format&fit=crop",

  business:
    "https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&auto=format&fit=crop",

  food: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900&auto=format&fit=crop",

  education:
    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=900&auto=format&fit=crop",

  travel:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop",

  general: fallbackImage,
};

// Returns a category-based image when no organizer image is available.
function getCategoryEventImage(event) {
  const title = (event.title || "").toLowerCase();
  const category = (event.categoryName || "").toLowerCase();
  const description = (event.description || "").toLowerCase();

  const searchText = `${title} ${category} ${description}`;

  // Sports
  if (/basketball|nba/.test(searchText)) {
    return eventImages.basketball;
  }

  if (/cricket|ipl|t20|test match/.test(searchText)) {
    return eventImages.cricket;
  }

  if (/football|soccer|fifa|premier league/.test(searchText)) {
    return eventImages.football;
  }

  if (/badminton/.test(searchText)) {
    return eventImages.badminton;
  }

  if (/tennis/.test(searchText)) {
    return eventImages.tennis;
  }

  if (/volleyball/.test(searchText)) {
    return eventImages.volleyball;
  }

  if (/athletics|marathon|running|track and field/.test(searchText)) {
    return eventImages.athletics;
  }

  if (/esports|e-sports|gaming|video game/.test(searchText)) {
    return eventImages.esports;
  }

  // Other event categories
  if (
    /technology|tech|java|software|developer|programming|coding|ai|computer|hackathon/.test(
      searchText,
    )
  ) {
    return eventImages.technology;
  }

  if (/music|concert|singing|dj|festival|band|live show/.test(searchText)) {
    return eventImages.music;
  }

  if (
    /art|painting|creative|exhibition|photography|design|fashion/.test(
      searchText,
    )
  ) {
    return eventImages.art;
  }

  if (
    /business|startup|entrepreneur|marketing|networking|leadership|conference/.test(
      searchText,
    )
  ) {
    return eventImages.business;
  }

  if (/food|cooking|culinary|restaurant|baking|chef/.test(searchText)) {
    return eventImages.food;
  }

  if (
    /education|learning|academic|seminar|student|training|workshop/.test(
      searchText,
    )
  ) {
    return eventImages.education;
  }

  if (
    /travel|tourism|adventure|trekking|camping|exploration/.test(searchText)
  ) {
    return eventImages.travel;
  }

  return eventImages.general;
}

// Image priority:
// 1. Organizer-provided imageUrl
// 2. Older event.image field (backward compatibility)
// 3. Automatically selected category image
function getEventImage(event) {
  if (typeof event.imageUrl === "string" && event.imageUrl.trim() !== "") {
    return event.imageUrl.trim();
  }

  if (typeof event.image === "string" && event.image.trim() !== "") {
    return event.image.trim();
  }

  return getCategoryEventImage(event);
}

function formatEventDate(dateTime) {
  if (!dateTime) return "Date to be announced";

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(price) {
  if (price === null || price === undefined) {
    return "Price unavailable";
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) {
    return "Price unavailable";
  }

  return `₹${numericPrice.toLocaleString("en-IN")}`;
}

function EventCard({ event, isFavorite, onToggleFavorite, onViewDetails }) {
  const category = event.categoryName || "General";
  const image = getEventImage(event);
  const categoryFallback = getCategoryEventImage(event);

  return (
    <article className="event-card">
      <div className="event-image">
        <img
          src={image}
          alt={event.title || "Event"}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;

            // First fallback: category-specific image
            if (!img.dataset.fallbackApplied) {
              img.dataset.fallbackApplied = "true";
              img.src = categoryFallback;
              return;
            }

            // Final fallback: general event image
            img.onerror = null;
            img.src = fallbackImage;
          }}
        />

        <span className="event-category">{category}</span>

        <button
          className={`favorite-btn ${isFavorite ? "favorited" : ""}`}
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite ?
              `Remove ${event.title} from favorites`
            : `Add ${event.title} to favorites`
          }
        >
          {isFavorite ? "♥" : "♡"}
        </button>
      </div>

      <div className="event-card-content">
        <div className="event-date">
          <span>📅</span>
          {formatEventDate(event.startDateTime)}
        </div>

        <h3>{event.title}</h3>

        <p className="event-location">
          📍 {event.venue || "Location to be announced"}
        </p>

        <div className="event-card-footer">
          <div className="event-price">
            <small>Starting from</small>
            <strong>{formatPrice(event.ticketPrice)}</strong>
          </div>

          <button
            type="button"
            className="event-view-btn"
            onClick={() => onViewDetails(event)}
          >
            View Details →
          </button>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
