import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import OrganizerTicketScanner from "../organizer/OrganizerTicketScanner";
import "./AdminEventManagement.css";

const initialForm = {
  title: "",
  description: "",
  venue: "",
  imageUrl: "",
  startDateTime: "",
  endDateTime: "",
  capacity: "",
  ticketPrice: "",
  categoryId: "",
};

// AUTOMATIC CATEGORY IMAGE MAPPING
const getCategoryImage = (categoryName) => {
  const images = {
    food: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200",
    "food & beverage":
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200",
    "food and beverage":
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200",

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
    gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200",

    music:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200",
    entertainment:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200",

    business:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200",
    conference:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",

    education:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200",
    workshop:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200",

    art: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200",
    culture:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200",

    travel:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
    adventure:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",

    technology:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
    "software development":
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
    "advanced software development":
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
  };

  const key = (categoryName || "").trim().toLowerCase();

  return (
    images[key] ||
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200"
  );
};

const getErrorMessage = (err, fallback) => {
  const data = err.response?.data;

  if (typeof data === "string") return data;

  return data?.message || data?.detail || fallback;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const toDateTimeInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

function OrganizerMyEvents() {
  const organizerEmail = (localStorage.getItem("eventsphere-email") || "")
    .trim()
    .toLowerCase();

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // QR SCANNER SELECTED EVENT
  const [scannerEvent, setScannerEvent] = useState(null);

  const [eventToDelete, setEventToDelete] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // FIND SELECTED CATEGORY
  const selectedCategory = categories.find(
    (category) => String(category.id) === form.categoryId,
  );

  // AUTOMATIC IMAGE PREVIEW
  const previewImage =
    form.imageUrl.trim() || getCategoryImage(selectedCategory?.name);

  // FETCH EVENTS AND CATEGORIES
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!organizerEmail) {
        setError("Organizer email not found. Please log in again.");
        setEvents([]);
        return;
      }

      const [eventResponse, categoryResponse] = await Promise.all([
        api.get("/events"),
        api.get("/categories"),
      ]);

      const allEvents =
        Array.isArray(eventResponse.data) ? eventResponse.data : [];

      const ownEvents = allEvents.filter(
        (event) =>
          (event.organizerEmail || "").trim().toLowerCase() === organizerEmail,
      );

      setEvents(ownEvents);

      setCategories(
        Array.isArray(categoryResponse.data) ? categoryResponse.data : [],
      );
    } catch (err) {
      console.error("Unable to load organizer events:", err);

      setError(
        getErrorMessage(err, "Unable to load your events. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  }, [organizerEmail]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // FILTER EVENTS
  const filteredEvents = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        !keyword ||
        event.title?.toLowerCase().includes(keyword) ||
        event.venue?.toLowerCase().includes(keyword);

      const matchesCategory =
        categoryFilter === "all" || String(event.categoryId) === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [events, search, categoryFilter]);

  // EVENT STATISTICS
  const totalEvents = events.length;

  const totalCapacity = events.reduce(
    (sum, event) => sum + Number(event.capacity || 0),
    0,
  );

  const totalBooked = events.reduce(
    (sum, event) => sum + Number(event.bookedTickets || 0),
    0,
  );

  const totalAvailable = events.reduce(
    (sum, event) =>
      sum +
      Number(
        event.availableTickets ??
          Math.max(
            0,
            Number(event.capacity || 0) - Number(event.bookedTickets || 0),
          ),
      ),
    0,
  );

  // CREATE EVENT
  const handleCreate = () => {
    setEditingEvent(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // EDIT EVENT
  const handleEdit = (event) => {
    setEditingEvent(event);

    const automaticImage = getCategoryImage(event.categoryName);

    const isAutomaticImage = event.imageUrl === automaticImage;

    setForm({
      title: event.title || "",
      description: event.description || "",
      venue: event.venue || "",
      imageUrl: isAutomaticImage ? "" : event.imageUrl || "",
      startDateTime: toDateTimeInput(event.startDateTime),
      endDateTime: toDateTimeInput(event.endDateTime),
      capacity: event.capacity ?? "",
      ticketPrice: event.ticketPrice ?? "",
      categoryId: event.categoryId ? String(event.categoryId) : "",
    });

    setError("");
    setSuccess("");
    setSelectedEvent(null);
    setShowForm(true);
  };

  // FORM INPUT CHANGE
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SAVE EVENT
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.venue.trim() ||
      !form.startDateTime ||
      !form.endDateTime ||
      form.capacity === "" ||
      form.ticketPrice === ""
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const startDate = new Date(form.startDateTime);
    const endDate = new Date(form.endDateTime);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      setError("End date and time must be after the start date and time.");
      return;
    }

    const capacity = Number(form.capacity);
    const ticketPrice = Number(form.ticketPrice);

    if (!Number.isInteger(capacity) || capacity < 1) {
      setError("Capacity must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      setError("Ticket price must be zero or greater.");
      return;
    }

    const imageUrl = form.imageUrl.trim();

    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          setError("Image URL must start with http:// or https://.");
          return;
        }
      } catch {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      venue: form.venue.trim(),
      imageUrl: imageUrl || null,
      startDateTime: startDate.toISOString(),
      endDateTime: endDate.toISOString(),
      capacity,
      ticketPrice,
      category: form.categoryId ? { id: Number(form.categoryId) } : null,
    };

    try {
      setSaving(true);

      if (editingEvent) {
        await api.put(`/events/${editingEvent.id}`, payload);

        setSuccess("Your event was updated successfully.");
      } else {
        await api.post("/events", payload);

        setSuccess("Your event was created successfully.");
      }

      setShowForm(false);
      setEditingEvent(null);
      setForm({ ...initialForm });

      await fetchData();
    } catch (err) {
      console.error("Unable to save organizer event:", err);

      setError(getErrorMessage(err, "Unable to save event. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  // VIEW EVENT
  const handleView = async (event) => {
    try {
      setError("");

      const response = await api.get(`/events/${event.id}`);

      const viewedEvent = response.data;

      if (
        (viewedEvent.organizerEmail || "").trim().toLowerCase() !==
        organizerEmail
      ) {
        setError("You are not authorized to view this event.");
        return;
      }

      setSelectedEvent(viewedEvent);
    } catch (err) {
      console.error("Unable to load event details:", err);

      setError(getErrorMessage(err, "Unable to load event details."));
    }
  };

  // OPEN DELETE CONFIRMATION MODAL
  const handleDelete = (event) => {
    setError("");
    setSuccess("");
    setEventToDelete(event);
  };

  // CONFIRM DELETE EVENT
  const confirmDelete = async () => {
    if (!eventToDelete || deletingId !== null) return;

    const eventId = eventToDelete.id;

    try {
      setDeletingId(eventId);
      setError("");
      setSuccess("");

      await api.delete(`/events/${eventId}`);

      setEvents((previous) => previous.filter((item) => item.id !== eventId));

      if (selectedEvent?.id === eventId) {
        setSelectedEvent(null);
      }

      if (scannerEvent?.id === eventId) {
        setScannerEvent(null);
      }

      setEventToDelete(null);

      setSuccess("Your event was deleted successfully.");
    } catch (err) {
      console.error("Unable to delete event:", err);

      setEventToDelete(null);

      setError(
        getErrorMessage(
          err,
          "Unable to delete event. It may have existing bookings.",
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  // CLOSE DELETE MODAL
  const closeDeleteModal = () => {
    if (deletingId !== null) return;

    setEventToDelete(null);
  };

  // CLOSE FORM
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingEvent(null);
    setForm({ ...initialForm });
    setError("");
  };

  // OPEN QR SCANNER FOR SELECTED EVENT
  const handleOpenScanner = (event) => {
    if (!event?.id) {
      setError("Unable to open scanner. Event information is missing.");
      return;
    }

    setError("");
    setSuccess("");
    setScannerEvent(event);
  };

  // CLOSE QR SCANNER
  const handleCloseScanner = () => {
    setScannerEvent(null);
  };

  return (
    <section className="admin-events-page organizer-events-page">
      <div className="admin-events-header">
        <div>
          <span className="admin-events-eyebrow">ORGANIZER WORKSPACE</span>

          <h1>My Events</h1>

          <p>
            Create and manage your events, ticket capacity and availability.
          </p>
        </div>

        <div className="admin-events-header-actions">
          <button
            type="button"
            className="admin-events-refresh"
            onClick={fetchData}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button
            type="button"
            className="admin-events-add"
            onClick={handleCreate}
          >
            + Create Event
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-events-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-events-alert success" role="status">
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="admin-events-stats">
        <div className="admin-events-stat-card">
          <span>My Events</span>
          <strong>{totalEvents}</strong>
          <small>Events you manage</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Total Capacity</span>
          <strong>{totalCapacity.toLocaleString("en-IN")}</strong>
          <small>Total ticket capacity</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Booked Tickets</span>
          <strong>{totalBooked.toLocaleString("en-IN")}</strong>
          <small>Tickets reserved</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Available Tickets</span>
          <strong>{totalAvailable.toLocaleString("en-IN")}</strong>
          <small>Remaining availability</small>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-events-toolbar">
        <div>
          <h2>My Events</h2>
          <p>{filteredEvents.length} events found</p>
        </div>

        <div className="admin-events-filters">
          <input
            type="search"
            placeholder="Search event title or venue..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search my events"
          />

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter events by category"
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EVENTS TABLE */}
      {loading ?
        <div className="admin-events-message">
          <div className="admin-events-spinner" />
          Loading your events...
        </div>
      : filteredEvents.length === 0 ?
        <div className="admin-events-message">
          <h3>No events found</h3>

          <p>
            You have not created any events yet, or your search returned no
            results.
          </p>
        </div>
      : <div className="admin-events-table-wrapper">
          <table className="admin-events-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Category</th>
                <th>Date</th>
                <th>Tickets</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id}>
                  <td>
                    <div className="admin-event-name">
                      <strong>{event.title}</strong>
                      <small>ID: {event.id}</small>
                      <small>{event.venue}</small>
                    </div>
                  </td>

                  <td>
                    <span className="admin-event-category">
                      {event.categoryName || "Uncategorized"}
                    </span>
                  </td>

                  <td>{formatDate(event.startDateTime)}</td>

                  <td>
                    <div className="admin-event-ticket-info">
                      <strong>
                        {event.bookedTickets ?? 0} / {event.capacity ?? 0}
                      </strong>

                      <small>
                        {event.availableTickets ??
                          Math.max(
                            0,
                            Number(event.capacity || 0) -
                              Number(event.bookedTickets || 0),
                          )}{" "}
                        available
                      </small>
                    </div>
                  </td>

                  <td>{formatCurrency(event.ticketPrice)}</td>

                  <td>
                    <div className="admin-event-actions">
                      <button
                        type="button"
                        className="admin-event-view"
                        onClick={() => handleView(event)}
                      >
                        View
                      </button>

                      {/* NEW QR SCANNER BUTTON */}
                      <button
                        type="button"
                        className="admin-event-view admin-event-scan"
                        onClick={() => handleOpenScanner(event)}
                        title={`Scan tickets for ${event.title}`}
                      >
                        Scan Tickets
                      </button>

                      <button
                        type="button"
                        className="admin-event-edit"
                        onClick={() => handleEdit(event)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="admin-event-delete"
                        onClick={() => handleDelete(event)}
                        disabled={deletingId === event.id}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="admin-event-modal-overlay">
          <div
            className="admin-event-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="organizer-event-form-title"
          >
            <div className="admin-event-modal-header">
              <div>
                <span className="admin-events-eyebrow">
                  EVENT CONFIGURATION
                </span>

                <h2 id="organizer-event-form-title">
                  {editingEvent ? "Edit My Event" : "Create New Event"}
                </h2>
              </div>

              <button
                type="button"
                className="admin-event-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-event-form-grid">
                <label>
                  Event Title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter event title"
                    required
                  />
                </label>

                <label>
                  Venue *
                  <input
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    placeholder="Enter event venue"
                    required
                  />
                </label>

                <label className="admin-event-full-width">
                  Description *
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your event"
                    rows="4"
                    required
                  />
                </label>

                {/* CATEGORY IMAGE AND CUSTOM IMAGE */}
                <div className="admin-event-full-width">
                  <label>
                    Custom Event Image URL (Optional)
                    <input
                      type="url"
                      name="imageUrl"
                      value={form.imageUrl}
                      onChange={handleChange}
                      placeholder="Leave empty for automatic category image"
                    />
                    <small>
                      EventSphere automatically selects an image based on your
                      category. Enter a custom URL only if you want to use your
                      own image.
                    </small>
                  </label>

                  {form.categoryId && (
                    <div style={{ marginTop: "14px" }}>
                      <span className="admin-event-image-preview-label">
                        {form.imageUrl.trim() ?
                          "Custom Image Preview"
                        : `Automatic ${
                            selectedCategory?.name || ""
                          } Image Preview`
                        }
                      </span>

                      <img
                        src={previewImage}
                        alt={`${
                          selectedCategory?.name || "Event"
                        } category preview`}
                        className="organizer-event-image-preview"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        onLoad={(event) => {
                          event.currentTarget.style.display = "block";
                        }}
                      />
                    </div>
                  )}
                </div>

                <label>
                  Start Date & Time *
                  <input
                    type="datetime-local"
                    name="startDateTime"
                    value={form.startDateTime}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  End Date & Time *
                  <input
                    type="datetime-local"
                    name="endDateTime"
                    value={form.endDateTime}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Ticket Capacity *
                  <input
                    type="number"
                    name="capacity"
                    min="1"
                    step="1"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="Enter capacity"
                    required
                  />
                </label>

                <label>
                  Ticket Price (₹) *
                  <input
                    type="number"
                    name="ticketPrice"
                    min="0"
                    step="0.01"
                    value={form.ticketPrice}
                    onChange={handleChange}
                    placeholder="Enter ticket price"
                    required
                  />
                </label>

                {/* CATEGORY SELECTION */}
                <label className="admin-event-full-width">
                  Category
                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={String(category.id)}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {error && (
                <div className="admin-events-alert error" role="alert">
                  {error}
                </div>
              )}

              <div className="admin-event-form-actions">
                <button
                  type="button"
                  className="admin-event-cancel"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-event-save"
                  disabled={saving}
                >
                  {saving ?
                    "Saving..."
                  : editingEvent ?
                    "Update Event"
                  : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EVENT DETAILS MODAL */}
      {selectedEvent && (
        <div
          className="admin-event-modal-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="admin-event-modal admin-event-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="organizer-event-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-event-modal-header">
              <div>
                <span className="admin-events-eyebrow">MY EVENT DETAILS</span>

                <h2 id="organizer-event-details-title">
                  {selectedEvent.title}
                </h2>
              </div>

              <button
                type="button"
                className="admin-event-modal-close"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close event details"
              >
                ×
              </button>
            </div>

            {selectedEvent.imageUrl && (
              <img
                src={selectedEvent.imageUrl}
                alt={selectedEvent.title}
                className="organizer-event-details-image"
              />
            )}

            <div className="admin-event-details-grid">
              <div>
                <span>Description</span>
                <strong>{selectedEvent.description || "—"}</strong>
              </div>

              <div>
                <span>Venue</span>
                <strong>{selectedEvent.venue || "—"}</strong>
              </div>

              <div>
                <span>Start Date</span>
                <strong>{formatDate(selectedEvent.startDateTime)}</strong>
              </div>

              <div>
                <span>End Date</span>
                <strong>{formatDate(selectedEvent.endDateTime)}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{selectedEvent.categoryName || "—"}</strong>
              </div>

              <div>
                <span>Ticket Price</span>
                <strong>{formatCurrency(selectedEvent.ticketPrice)}</strong>
              </div>

              <div>
                <span>Total Capacity</span>
                <strong>{selectedEvent.capacity ?? 0}</strong>
              </div>

              <div>
                <span>Booked Tickets</span>
                <strong>{selectedEvent.bookedTickets ?? 0}</strong>
              </div>

              <div>
                <span>Available Tickets</span>
                <strong>{selectedEvent.availableTickets ?? 0}</strong>
              </div>

              <div>
                <span>Created At</span>
                <strong>{formatDate(selectedEvent.createdAt)}</strong>
              </div>
            </div>

            <div className="admin-event-form-actions">
              <button
                type="button"
                className="admin-event-cancel"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="admin-event-save"
                onClick={() => handleEdit(selectedEvent)}
              >
                Edit Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {eventToDelete && (
        <div className="admin-event-modal-overlay" onClick={closeDeleteModal}>
          <div
            className="admin-event-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="organizer-delete-title"
            aria-describedby="organizer-delete-description"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="admin-event-confirm-close"
              onClick={closeDeleteModal}
              disabled={deletingId !== null}
              aria-label="Close confirmation"
            >
              ×
            </button>

            <div className="admin-event-delete-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5" />
                <path d="M14 11v5" />
              </svg>
            </div>

            <span className="admin-event-confirm-eyebrow">DELETE EVENT</span>

            <h2 id="organizer-delete-title">Are you sure?</h2>

            <p
              id="organizer-delete-description"
              className="admin-event-confirm-description"
            >
              You are about to permanently delete this event. This action cannot
              be undone.
            </p>

            <div className="admin-event-confirm-event">
              <span>Event selected</span>
              <strong>{eventToDelete.title}</strong>
              <small>Event ID: {eventToDelete.id}</small>
            </div>

            <div className="admin-event-delete-warning">
              <span>!</span>
              <p>Events with existing booking records cannot be deleted.</p>
            </div>

            <div className="admin-event-confirm-actions">
              <button
                type="button"
                className="admin-event-confirm-cancel"
                onClick={closeDeleteModal}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-event-confirm-delete"
                onClick={confirmDelete}
                disabled={deletingId !== null}
              >
                {deletingId !== null ?
                  <>
                    <span className="admin-event-delete-spinner" />
                    Deleting...
                  </>
                : "Delete Event"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORGANIZER QR TICKET SCANNER */}
      {scannerEvent && (
        <OrganizerTicketScanner
          event={scannerEvent}
          onClose={handleCloseScanner}
        />
      )}
    </section>
  );
}

export default OrganizerMyEvents;
