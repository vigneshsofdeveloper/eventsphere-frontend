import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axiosConfig";
import "./AdminEventManagement.css";

const initialForm = {
  title: "",
  description: "",
  venue: "",
  startDateTime: "",
  endDateTime: "",
  capacity: "",
  ticketPrice: "",
  categoryId: "",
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

function AdminEventManagement() {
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

  // Custom delete confirmation state
  const [eventToDelete, setEventToDelete] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // LOAD EVENTS AND CATEGORIES
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, categoryResponse] = await Promise.all([
        api.get("/events"),
        api.get("/categories"),
      ]);

      setEvents(Array.isArray(eventResponse.data) ? eventResponse.data : []);

      setCategories(
        Array.isArray(categoryResponse.data) ? categoryResponse.data : [],
      );
    } catch (err) {
      console.error("Unable to load event management data:", err);

      setError(
        getErrorMessage(err, "Unable to load events. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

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
        event.venue?.toLowerCase().includes(keyword) ||
        event.organizerName?.toLowerCase().includes(keyword) ||
        event.organizerEmail?.toLowerCase().includes(keyword);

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

  // OPEN CREATE FORM
  const handleCreate = () => {
    setEditingEvent(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (event) => {
    setEditingEvent(event);

    setForm({
      title: event.title || "",
      description: event.description || "",
      venue: event.venue || "",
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

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      venue: form.venue.trim(),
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
        setSuccess("Event updated successfully.");
      } else {
        await api.post("/events", payload);
        setSuccess("Event created successfully.");
      }

      setShowForm(false);
      setEditingEvent(null);
      setForm({ ...initialForm });

      await fetchData();
    } catch (err) {
      console.error("Unable to save event:", err);

      setError(getErrorMessage(err, "Unable to save event. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  // VIEW EVENT DETAILS
  const handleView = async (event) => {
    try {
      setError("");

      const response = await api.get(`/events/${event.id}`);
      setSelectedEvent(response.data);
    } catch (err) {
      console.error("Unable to load event details:", err);

      setError(getErrorMessage(err, "Unable to load event details."));
    }
  };

  // OPEN DELETE CONFIRMATION MODAL
  const handleDelete = (event) => {
    setEventToDelete(event);
    setError("");
    setSuccess("");
  };

  // CONFIRM EVENT DELETION
  const confirmDelete = async () => {
    if (!eventToDelete || deletingId !== null) return;

    const event = eventToDelete;

    try {
      setDeletingId(event.id);
      setError("");
      setSuccess("");

      await api.delete(`/events/${event.id}`);

      setEvents((previous) => previous.filter((item) => item.id !== event.id));

      if (selectedEvent?.id === event.id) {
        setSelectedEvent(null);
      }

      setEventToDelete(null);
      setSuccess("Event deleted successfully.");
    } catch (err) {
      console.error("Unable to delete event:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to delete event. It may have existing bookings.",
        ),
      );

      setEventToDelete(null);
    } finally {
      setDeletingId(null);
    }
  };

  // CLOSE FORM
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingEvent(null);
    setForm({ ...initialForm });
    setError("");
  };

  return (
    <section className="admin-events-page">
      {/* HEADER */}
      <div className="admin-events-header">
        <div>
          <span className="admin-events-eyebrow">ADMINISTRATION</span>

          <h1>Event Management</h1>

          <p>
            Manage events, organizers, ticket availability and event
            information.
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

      {/* ALERTS */}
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
          <span>Total Events</span>
          <strong>{totalEvents}</strong>
          <small>Registered events</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Total Capacity</span>
          <strong>{totalCapacity.toLocaleString("en-IN")}</strong>
          <small>Event ticket capacity</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Booked Tickets</span>
          <strong>{totalBooked.toLocaleString("en-IN")}</strong>
          <small>Reserved tickets</small>
        </div>

        <div className="admin-events-stat-card">
          <span>Available Tickets</span>
          <strong>{totalAvailable.toLocaleString("en-IN")}</strong>
          <small>Remaining availability</small>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="admin-events-toolbar">
        <div>
          <h2>All Events</h2>
          <p>{filteredEvents.length} events found</p>
        </div>

        <div className="admin-events-filters">
          <input
            type="search"
            placeholder="Search title, venue or organizer..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search events"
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
          Loading events...
        </div>
      : filteredEvents.length === 0 ?
        <div className="admin-events-message">
          <h3>No events found</h3>
          <p>Try changing your search or create a new event.</p>
        </div>
      : <div className="admin-events-table-wrapper">
          <table className="admin-events-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Organizer</th>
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
                    <div className="admin-event-organizer">
                      <strong>{event.organizerName || "—"}</strong>
                      <small>{event.organizerEmail || "—"}</small>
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
            aria-labelledby="admin-event-form-title"
          >
            <div className="admin-event-modal-header">
              <div>
                <span className="admin-events-eyebrow">
                  EVENT CONFIGURATION
                </span>

                <h2 id="admin-event-form-title">
                  {editingEvent ? "Edit Event" : "Create New Event"}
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
            aria-labelledby="admin-event-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-event-modal-header">
              <div>
                <span className="admin-events-eyebrow">EVENT DETAILS</span>

                <h2 id="admin-event-details-title">{selectedEvent.title}</h2>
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
                <span>Organizer</span>
                <strong>{selectedEvent.organizerName || "—"}</strong>
              </div>

              <div>
                <span>Organizer Email</span>
                <strong>{selectedEvent.organizerEmail || "—"}</strong>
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
        <div
          className="admin-event-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && deletingId === null) {
              setEventToDelete(null);
            }
          }}
        >
          <div
            className="admin-event-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
          >
            <button
              type="button"
              className="admin-event-confirm-close"
              onClick={() => setEventToDelete(null)}
              disabled={deletingId !== null}
              aria-label="Close delete confirmation"
            >
              ×
            </button>

            <div className="admin-event-delete-icon">
              <span>!</span>
            </div>

            <span className="admin-event-confirm-eyebrow">
              DELETE CONFIRMATION
            </span>

            <h2 id="delete-event-title">Delete Event?</h2>

            <p className="admin-event-confirm-description">
              Are you sure you want to delete this event?
            </p>

            <div className="admin-event-confirm-event">
              <span>Selected event</span>
              <strong>{eventToDelete.title}</strong>
              <small>Event ID: #{eventToDelete.id}</small>
            </div>

            <div className="admin-event-delete-warning">
              <span>Important</span>
              <p>
                Events with existing booking records cannot be deleted. This
                action cannot be undone.
              </p>
            </div>

            <div className="admin-event-confirm-actions">
              <button
                type="button"
                className="admin-event-confirm-cancel"
                onClick={() => setEventToDelete(null)}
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
                {deletingId === eventToDelete.id ?
                  "Deleting..."
                : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminEventManagement;
