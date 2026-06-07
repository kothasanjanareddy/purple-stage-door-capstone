import { useEffect, useState } from 'react';
import axios from 'axios';
import '../../src/assets/css/Event.css';
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { registerForEvent, cancelRegistration } from "../api/eventRegistrations";

const Events = () => {
  const { user, getUserId, getUserType, canRegisterForEvents, isAdmin: isAdminUser } = useUser();
  const isAdmin = isAdminUser();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [registeringEventId, setRegisteringEventId] = useState(null);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/events`);

      console.log('API Response:', res.data);

      const eventsData = Array.isArray(res.data) ? res.data : 
                        res.data.events ? res.data.events : 
                        res.data.data ? res.data.data : [];

      setEvents(eventsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegister = async (eventId) => {
    if (!user) {
      alert("Please sign in to register for events");
      navigate("/signin");
      return;
    }

    if (!canRegisterForEvents()) {
      alert("Only members and volunteers can register for events");
      return;
    }

    try {
      setRegisteringEventId(eventId);
      await registerForEvent(eventId, getUserId(), getUserType());
      alert("✅ Registration successful! Check 'My Events' to see your registrations.");
      await fetchEvents();
    } catch (error) {
      console.error("Registration error:", error);
      const errorMsg = error.message || error.error || "Failed to register for event";
      alert(`❌ ${errorMsg}`);
    } finally {
      setRegisteringEventId(null);
    }
  };

  const handleCancelRegistration = async (eventId) => {
    const confirmCancel = window.confirm("Are you sure you want to cancel your registration?");
    if (!confirmCancel) return;

    try {
      setRegisteringEventId(eventId);
      await cancelRegistration(eventId, getUserId(), getUserType());
      alert("✅ Registration cancelled successfully");
      await fetchEvents();
    } catch (error) {
      console.error("Cancel registration error:", error);
      alert("❌ Failed to cancel registration");
    } finally {
      setRegisteringEventId(null);
    }
  };

  const isUserRegistered = (event) => {
    if (!user || !event.registrations) return false;
    const userId = getUserId();
    const userType = getUserType();
    
    return event.registrations.some(
      reg => reg.userId === userId && 
             reg.userType === userType && 
             reg.registrationStatus !== "cancelled"
    );
  };

  const getUserRegistrationStatus = (event) => {
    if (!user || !event.registrations) return null;
    const userId = getUserId();
    const userType = getUserType();
    
    const registration = event.registrations.find(
      reg => reg.userId === userId && reg.userType === userType
    );
    
    return registration?.registrationStatus || null;
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    
    const confirmDelete = window.confirm("Are you sure you want to delete this event?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("authToken");

      await axios.delete(`${API_URL}/events/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setEvents(events.filter(event => event._id !== id));
      alert("✅ Event deleted successfully!");
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("❌ Failed to delete event. Make sure you have the right permissions.");
    }
  };

  if (loading) {
    return (
      <div className="events-page">
        <div className="loading-message fade-in">
          <div className="loading-spinner"></div>
          Loading events...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="events-page">
        <div className="error-message fade-in">
          ⚠️ Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header fade-in">
        <h5 className="center-align purple-text">
          <b>UPCOMING EVENTS</b>
        </h5>
        <p className="page-subtitle">Join us for amazing experiences and memorable moments</p>
      </div>

      <div className="events-container">
        <div className="events-header">
          <div>
            <h5 style={{ color: '#2c3e50', margin: 0 }}>
              {events.length} Event{events.length !== 1 ? 's' : ''} Found
            </h5>
          </div>
          <button 
            onClick={fetchEvents}
            className="refresh-btn hover-lift"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Refreshing...
              </>
            ) : (
              '🔄 Refresh Events'
            )}
          </button>
        </div><br></br>

        {!Array.isArray(events) || events.length === 0 ? (
          <div className="no-events-message fade-in">
            <h3>📅 No Events Available</h3>
            <p>Check back later for upcoming events and activities!</p>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((event, index) => {
              const isRegistered = isUserRegistered(event);
              const registrationStatus = getUserRegistrationStatus(event);
              const isProcessing = registeringEventId === event._id;

              return (
                <div
                  key={event._id}
                  className={`event-card hover-glow fade-in ${
                    isAdmin ? "admin-clickable" : ""
                  }`}
                  style={{
                    animationDelay: `${index * 0.1}s`,
                    cursor: isAdmin ? "pointer" : "default",
                    position: "relative",
                  }}
                  onClick={() => {
                    if (isAdmin) {
                      navigate(`/admin/event-details/${event._id}`);
                    }
                  }}
                >
                  {isAdmin && (
                    <div
                      style={{
                        position: "absolute",
                        top: "15px",
                        right: "15px",
                        display: "flex",
                        gap: "10px",
                        zIndex: 10,
                      }}
                    >
                      <div
                        style={{
                          background: "linear-gradient(135deg, #8700B8, #8700B8)",
                          color: "white",
                          padding: "8px 15px",
                          borderRadius: "20px",
                          fontSize: "0.85em",
                          fontWeight: "600",
                          boxShadow: "0 2px 8px rgba(135, 0, 184, 0.3)",
                        }}
                      >
                        Click to Manage
                      </div>
                      <button
                        onClick={(e) => handleDelete(event._id, e)}
                        style={{
                          background: "linear-gradient(135deg, #e74c3c, #c0392b)",
                          color: "white",
                          padding: "8px 15px",
                          borderRadius: "20px",
                          fontSize: "0.85em",
                          fontWeight: "600",
                          border: "none",
                          cursor: "pointer",
                          boxShadow: "0 2px 8px rgba(231, 76, 60, 0.3)",
                          transition: "all 0.3s ease",
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(231, 76, 60, 0.4)";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "0 2px 8px rgba(231, 76, 60, 0.3)";
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  )}
                  <br></br>

                  <h2 className="event-title">{event.title}</h2><br></br>

                  {isRegistered && registrationStatus && (
                    <div
                      className={`registration-badge status-${registrationStatus}`}
                    >
                      {registrationStatus === "pending" &&
                        "⏳ Pending Approval"}
                      {registrationStatus === "confirmed" && "✅ Confirmed"}
                      {registrationStatus === "cancelled" && "❌ Cancelled"}
                    </div>
                  )}

                  <div className="event-details">
                    <div className="event-detail">
                      <span className="detail-label">📍 Location:</span>
                      <span>{event.place}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">🕒 Time:</span>
                      <span>{new Date(event.time).toLocaleString()}</span>
                    </div>
                  </div><br></br>


                  {event.description && (
                    <div className="event-description">
                      <strong>Description:</strong>
                      <br />
                      {event.description}
                    </div>
                  )}

                  {event.photo && (
                    <img
                      src={event.photo}
                      alt={event.title}
                      className="event-image"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  )}

                  {canRegisterForEvents() && (
                    <div
                      className="event-registration-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isRegistered ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRegister(event._id);
                          }}
                          className="register-btn"
                          disabled={isProcessing}
                        >
                          {isProcessing
                            ? "Registering..."
                            : "🎫 Register for Event"}
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelRegistration(event._id);
                          }}
                          className="cancel-registration-btn"
                          disabled={isProcessing}
                        >
                          {isProcessing
                            ? "Cancelling..."
                            : "Cancel Registration"}
                        </button>
                      )}
                    </div>
                  )}

                  {event.registrationLink && (
                    <a
                      href={event.registrationLink}
                      target="_blank"
                      rel="noreferrer"
                      className="register-link"
                      style={{ color: "purple !important" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      🔗 External Registration
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;