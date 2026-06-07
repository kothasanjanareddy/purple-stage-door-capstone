import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { getMyRegistrations, cancelRegistration } from '../api/eventRegistrations';
import '../assets/css/Event.css';

const MyEvents = () => {
  const { user, getUserId, getUserType, canRegisterForEvents } = useUser();
  const navigate = useNavigate();
  
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'pending', 'confirmed'
  const [cancellingId, setCancellingId] = useState(null);

  const fetchMyEvents = async () => {
  if (!user || !canRegisterForEvents()) {
    setError('Please sign in as a member or volunteer to view your events');
    setLoading(false);
    return;
  }

  try {
    setLoading(true);
    const userId = getUserId();
    const userType = getUserType();
    
    // ⚠️ IMPORTANT: Don't pass status filter to get ALL registrations
    const data = await getMyRegistrations(userId, userType, null);
    
    console.log('My registrations:', data);
    
    // ⚠️ FIX: Filter out cancelled registrations on frontend
    const activeRegistrations = (data.registrations || []).filter(
      reg => reg.registrationStatus !== 'cancelled'
    );
    
    setRegistrations(activeRegistrations);
    setError(null);
  } catch (err) {
    console.error('Error fetching registrations:', err);
    setError('Failed to load your events');
    setRegistrations([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchMyEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Handle cancel registration
  const handleCancelRegistration = async (eventId, eventTitle) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to cancel your registration for "${eventTitle}"?`
    );
    
    if (!confirmCancel) return;

    try {
      setCancellingId(eventId);
      await cancelRegistration(eventId, getUserId(), getUserType());
      alert('✅ Registration cancelled successfully');
      // Refresh the list
      await fetchMyEvents();
    } catch (error) {
      console.error('Cancel error:', error);
      alert('❌ Failed to cancel registration');
    } finally {
      setCancellingId(null);
    }
  };

  // Filter registrations by status
  const filteredRegistrations = registrations.filter((reg) => {
    if (filterStatus === 'all') return reg.registrationStatus !== 'cancelled';
    return reg.registrationStatus === filterStatus;
  });

  // Redirect if not authorized
  if (!user) {
    return (
      <div className="events-page">
        <div className="error-message fade-in">
          <h3>🔒 Access Denied</h3>
          <p>Please sign in to view your registered events.</p>
          <button 
            onClick={() => navigate('/signin')}
            className="submit-btn"
            style={{ marginTop: '20px' }}
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (!canRegisterForEvents()) {
    return (
      <div className="events-page">
        <div className="error-message fade-in">
          <h3>⚠️ Access Restricted</h3>
          <p>Only members and volunteers can view registered events.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="events-page">
        <div className="loading-message fade-in">
          <div className="loading-spinner"></div>
          Loading your events...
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
      {/* Page Header */}
      <div className="page-header fade-in">
        <h5 className="center-align purple-text">
          <b>MY REGISTERED EVENTS</b>
        </h5>
        <p className="page-subtitle">
          Events you have registered for • {user.name || user.email}
        </p>
      </div>

      <div className="events-container">
        {/* Header with Filter and Refresh */}
        <div className="events-header">
          <div>
            <h5 style={{ color: '#2c3e50', margin: 0 }}>
              {filteredRegistrations.length} Event{filteredRegistrations.length !== 1 ? 's' : ''} Found
            </h5>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {/* Status Filter */}
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
              style={{
                padding: '10px 15px',
                borderRadius: '20px',
                border: '2px solid #8700B8',
                background: 'white',
                color: '#2c3e50',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <option value="all">All Active</option>
              <option value="pending">⏳ Pending</option>
              <option value="confirmed">✅ Confirmed</option>
              <option value="cancelled">❌ Cancelled</option>
            </select>

            {/* Refresh Button */}
            <button 
              onClick={fetchMyEvents}
              className="refresh-btn hover-lift"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Refreshing...
                </>
              ) : (
                '🔄 Refresh'
              )}
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {filteredRegistrations.length === 0 ? (
          <div className="no-events-message fade-in">
            <h3>📅 No Events Found</h3>
            {filterStatus === 'all' ? (
              <>
                <p>You have not registered for any events yet.</p>
                <button 
                  onClick={() => navigate('/events')}
                  className="submit-btn"
                  style={{ marginTop: '20px' }}
                >
                  Browse Events
                </button>
              </>
            ) : (
              <p>No {filterStatus} events found. Try changing the filter.</p>
            )}
          </div>
        ) : (
          <div className="events-grid">
            {filteredRegistrations.map((registration, index) => {
              const event = registration.eventId;
              if (!event) return null; // Skip if event was deleted

              const isCancelling = cancellingId === event._id;
              const status = registration.registrationStatus;

              return (
                <div 
                  key={registration._id} 
                  className="event-card hover-glow fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Registration Status Badge */}
                  <div className={`registration-badge status-${status}`}>
                    {status === "pending" && "⏳ Pending Approval"}
                    {status === "confirmed" && "✅ Confirmed"}
                    {status === "cancelled" && "❌ Cancelled"}
                  </div>

                  {/* Event Title */}
                  <h2 className="event-title">{event.title}</h2>

                  {/* Event Details */}
                  <div className="event-details">
                    <div className="event-detail">
                      <span className="detail-label">📍 Location:</span>
                      <span>{event.place}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">🕒 Time:</span>
                      <span>{new Date(event.time).toLocaleString()}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">📅 Registered:</span>
                      <span>{new Date(registration.registeredAt).toLocaleDateString()}</span>
                    </div>
                    {registration.confirmedAt && (
                      <div className="event-detail">
                        <span className="detail-label">✅ Confirmed:</span>
                        <span>{new Date(registration.confirmedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Event Description */}
                  {event.description && (
                    <div className="event-description">
                      <strong>Description:</strong><br />
                      {event.description}
                    </div>
                  )}

                  {/* Event Image */}
                  {event.photo && (
                    <img 
                      src={event.photo} 
                      alt={event.title} 
                      className="event-image"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}

                  {/* Action Buttons */}
                  {status !== 'cancelled' && (
                    <div className="event-registration-actions">
                      <button
                        onClick={() => handleCancelRegistration(event._id, event.title)}
                        className="cancel-registration-btn"
                        disabled={isCancelling}
                      >
                        {isCancelling ? "Cancelling..." : "Cancel Registration"}
                      </button>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {registration.notes && (
                    <div style={{
                      marginTop: '15px',
                      padding: '10px',
                      background: '#fff3cd',
                      borderRadius: '8px',
                      borderLeft: '4px solid #ffc107',
                    }}>
                      <strong>📝 Note:</strong> {registration.notes}
                    </div>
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

export default MyEvents;