import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { getEventRegistrations } from '../api/eventRegistrations';
import axios from 'axios';
import '../assets/css/Event.css';

const EventAttendees = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useUser();
  
  const [event, setEvent] = useState(null);
  const [confirmedUsers, setConfirmedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/events');
      return;
    }
    fetchConfirmedUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const fetchConfirmedUsers = async () => {
    try {
      setLoading(true);

      const eventResponse = await axios.get(`${API_URL}/events/${eventId}`);
      setEvent(eventResponse.data);

      const data = await getEventRegistrations(eventId);
      
      const confirmed = data.registrations.filter(
        reg => reg.registrationStatus === 'confirmed'
      );
      
      setConfirmedUsers(confirmed);
      setError(null);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load confirmed attendees');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = confirmedUsers.filter((user) => {
    if (filterType === 'all') return true;
    return user.userType === filterType;
  });

  const members = filteredUsers.filter(u => u.userType === 'member');
  const volunteers = filteredUsers.filter(u => u.userType === 'volunteer');

  if (loading) {
    return (
      <div className="events-page">
        <div className="loading-message fade-in">
          <div className="loading-spinner"></div>
          Loading confirmed attendees...
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="events-page">
        <div className="error-message fade-in">
          ⚠️ {error || 'Event not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header fade-in">
        <h5 className="center-align purple-text">
          <b>CONFIRMED ATTENDEES</b>
        </h5>
        <p className="page-subtitle">{event.title}</p>
      </div>

      <div className="events-container">
        <button 
          onClick={() => navigate(`/admin/event-details/${eventId}`)}
          className="refresh-btn"
          style={{ marginBottom: '20px' }}
        >
          ← Back to Event Details
        </button>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <div className="stat-card">
            <div className="stat-number">{confirmedUsers.length}</div>
            <div className="stat-label">Total Confirmed</div>
          </div>
          <div className="stat-card member">
            <div className="stat-number">{members.length}</div>
            <div className="stat-label">👤 Members</div>
          </div>
          <div className="stat-card volunteer">
            <div className="stat-number">{volunteers.length}</div>
            <div className="stat-label">🤝 Volunteers</div>
          </div>
        </div>

        <div className="events-header">
          <h5 style={{ color: '#2c3e50', margin: 0 }}>
            {filteredUsers.length} Confirmed Attendee{filteredUsers.length !== 1 ? 's' : ''}
          </h5>
          
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              padding: '10px 15px',
              borderRadius: '20px',
              border: '2px solid #8700B8',
              background: 'white',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            <option value="all">All Attendees</option>
            <option value="member">👤 Members Only</option>
            <option value="volunteer">🤝 Volunteers Only</option>
          </select>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="no-events-message fade-in">
            <h3>👥 No Confirmed Attendees</h3>
            <p>No confirmed registrations for this event yet.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredUsers.map((registration, index) => {
              const user = registration.userId;

              return (
                <div 
                  key={registration._id}
                  className="event-card hover-glow fade-in"
                  style={{ 
                    animationDelay: `${index * 0.1}s`,
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/admin/user-profile/${user._id}/${registration.userType}`)}
                >
                  <div style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                  }}>
                    <span className={`user-type-badge ${registration.userType}`}>
                      {registration.userType === 'member' ? '👤 Member' : '🤝 Volunteer'}
                    </span>
                  </div>

                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8700B8, #a569bd)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2em',
                    fontWeight: '700',
                    margin: '0 auto 15px'
                  }}>
                    {user?.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>

                  <h2 className="event-title" style={{ textAlign: 'center' }}>
                    {user?.name || 'Unknown'}
                  </h2>

                  <div className="event-details">
                    <div className="event-detail">
                      <span className="detail-label">📧 Email:</span>
                      <span>{user?.email || 'N/A'}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">📱 Phone:</span>
                      <span>{user?.phone || 'N/A'}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">✅ Confirmed:</span>
                      <span>{new Date(registration.confirmedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventAttendees;