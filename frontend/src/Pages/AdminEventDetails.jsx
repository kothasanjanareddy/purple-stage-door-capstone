import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import axios from 'axios';
import { 
  getEventRegistrations, 
  updateRegistrationStatus 
} from '../api/eventRegistrations';
import '../assets/css/Event.css';

const AdminEventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useUser();
  
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('active');

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchEventDetails = async () => {
    try {
      setLoading(true);

      const eventResponse = await axios.get(`${API_URL}/events/${eventId}`);
      setEvent(eventResponse.data);

      const registrationsData = await getEventRegistrations(eventId);
      setRegistrations(registrationsData.registrations || []);
      
      setError(null);
    } catch (err) {
      console.error('Error fetching event details:', err);
      setError('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/events');
      return;
    }
    fetchEventDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const handleApprove = async (registrationId, userName) => {
    if (!window.confirm(`Approve registration for ${userName}?`)) return;

    try {
      setProcessingId(registrationId);
      await updateRegistrationStatus(
        eventId, 
        registrationId, 
        'confirmed',
        'Approved by admin'
      );
      
      await fetchEventDetails();
      setError(null);
      
    } catch (error) {
      console.error('Approve error:', error);
      setError(`Failed to approve ${userName}'s registration`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (registrationId, userName) => {
    const reason = window.prompt(`Reject ${userName}'s registration?\n\nOptional reason:`);
    if (reason === null) return;

    try {
      setProcessingId(registrationId);
      await updateRegistrationStatus(
        eventId, 
        registrationId, 
        'cancelled',
        reason || 'Rejected by admin'
      );
      
      await fetchEventDetails();
      setError(null);
      
    } catch (error) {
      console.error('Reject error:', error);
      setError(`Failed to reject ${userName}'s registration`);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    let matchesType = true;
    let matchesStatus = true;

    if (filterType !== 'all') {
      matchesType = reg.userType === filterType;
    }

    if (filterStatus === 'active') {
      matchesStatus = reg.registrationStatus === 'pending' || reg.registrationStatus === 'confirmed';
    } else if (filterStatus === 'all') {
      matchesStatus = true;
    } else {
      matchesStatus = reg.registrationStatus === filterStatus;
    }

    return matchesType && matchesStatus;
  });

  const stats = {
    total: registrations.length,
    pending: registrations.filter(r => r.registrationStatus === 'pending').length,
    confirmed: registrations.filter(r => r.registrationStatus === 'confirmed').length,
    cancelled: registrations.filter(r => r.registrationStatus === 'cancelled').length,
    members: registrations.filter(r => r.userType === 'member').length,
    volunteers: registrations.filter(r => r.userType === 'volunteer').length,
  };

  if (loading) {
    return (
      <div className="events-page">
        <div className="loading-message fade-in">
          <div className="loading-spinner"></div>
          Loading event details...
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="events-page">
        <div className="error-message fade-in">
          ⚠️ {error || 'Event not found'}
          <button 
            onClick={() => navigate('/events')}
            className="submit-btn"
            style={{ marginTop: '20px' }}
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header fade-in">
        <h5 className="center-align purple-text">
          <b>MANAGE EVENT REGISTRATIONS</b>
        </h5>
        <p className="page-subtitle">Admin Dashboard</p>
      </div>

      <div className="events-container">
        <button 
          onClick={() => navigate('/events')}
          className="refresh-btn"
          style={{ marginBottom: '20px' }}
        >
          ← Back to Events
        </button>

        {error && (
          <div style={{
            padding: '15px',
            marginBottom: '20px',
            borderRadius: '10px',
            background: error.includes('Failed') ? '#f8d7da' : '#d4edda',
            color: error.includes('Failed') ? '#721c24' : '#155724',
            border: `2px solid ${error.includes('Failed') ? '#f5c6cb' : '#c3e6cb'}`
          }}>
            {error}
          </div>
        )}

        <div className="event-card fade-in" style={{ marginBottom: '30px' }}>
          <h2 className="event-title">{event.title}</h2>
          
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
              <span className="detail-label">📊 Status:</span>
              <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
                {event.eventStatus || 'Open'}
              </span>
            </div>
            {event.maxCapacity && (
              <div className="event-detail">
                <span className="detail-label">👥 Capacity:</span>
                <span>{stats.confirmed} / {event.maxCapacity}</span>
              </div>
            )}
          </div>

          {event.description && (
            <div className="event-description">
              <strong>Description:</strong><br />
              {event.description}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
            <button 
              onClick={() => navigate(`/event-update/${eventId}`)}
              className="register-btn"
            >
              ✏️ Edit Event
            </button>
            <button 
              onClick={() => navigate(`/admin/event-attendees/${eventId}`)}
              className="register-btn"
              style={{ background: 'linear-gradient(135deg, #3498db, #2980b9)' }}
            >
              👥 View Confirmed Attendees ({stats.confirmed})
            </button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Registrations</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-label">⏳ Pending</div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-number">{stats.confirmed}</div>
            <div className="stat-label">✅ Confirmed</div>
          </div>
          <div className="stat-card cancelled">
            <div className="stat-number">{stats.cancelled}</div>
            <div className="stat-label">❌ Cancelled</div>
          </div>
          <div className="stat-card member">
            <div className="stat-number">{stats.members}</div>
            <div className="stat-label">Members</div>
          </div>
          <div className="stat-card volunteer">
            <div className="stat-number">{stats.volunteers}</div>
            <div className="stat-label">Volunteers</div>
          </div>
        </div>

        <div className="events-header">
          <div>
            <h5 style={{ color: '#2c3e50', margin: 0 }}>
              {filteredRegistrations.length} Registration{filteredRegistrations.length !== 1 ? 's' : ''}
            </h5>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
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
              <option value="all">All Users</option>
              <option value="member">Members Only</option>
              <option value="volunteer">Volunteers Only</option>
            </select>

            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                padding: '10px 15px',
                borderRadius: '20px',
                border: '2px solid #8700B8',
                background: 'white',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <option value="active">Active Only</option>
              <option value="all">All Status</option>
              <option value="pending">⏳ Pending Only</option>
              <option value="confirmed">✅ Confirmed Only</option>
              <option value="cancelled">❌ Cancelled Only</option>
            </select>

            <button 
              onClick={fetchEventDetails}
              className="refresh-btn"
              disabled={loading}
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {filteredRegistrations.length === 0 ? (
          <div className="no-events-message fade-in">
            <h3>📋 No Registrations Found</h3>
            <p>No registrations match your filter criteria.</p>
          </div>
        ) : (
          <div className="registrations-table">
            {filteredRegistrations.map((registration, index) => {
              const user = registration.userId;
              const isProcessing = processingId === registration._id;

              return (
                <div 
                  key={registration._id}
                  className="registration-row fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="registration-info">
                    <div className="user-avatar">
                      {user?.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div className="user-details">
                      <h4>{user?.name || 'Unknown'}</h4>
                      <p>📧 {user?.email || 'N/A'}</p>
                      <p>📱 {user?.phone || 'N/A'}</p>
                      <span className={`user-type-badge ${registration.userType}`}>
                        {registration.userType === 'member' ? '👤 Member' : '🤝 Volunteer'}
                      </span>
                    </div>
                  </div>

                  <div className="registration-meta">
                    <div className={`status-badge status-${registration.registrationStatus}`}>
                      {registration.registrationStatus === 'pending' && '⏳ Pending'}
                      {registration.registrationStatus === 'confirmed' && '✅ Confirmed'}
                      {registration.registrationStatus === 'cancelled' && '❌ Cancelled'}
                    </div>
                    <p style={{ fontSize: '0.9em', color: '#666', marginTop: '5px' }}>
                      Registered: {new Date(registration.registeredAt).toLocaleDateString()}
                    </p>
                    {registration.confirmedAt && (
                      <p style={{ fontSize: '0.9em', color: '#27ae60' }}>
                        Confirmed: {new Date(registration.confirmedAt).toLocaleDateString()}
                      </p>
                    )}
                    {registration.notes && (
                      <p style={{ 
                        fontSize: '0.85em', 
                        color: '#666', 
                        fontStyle: 'italic',
                        marginTop: '5px',
                        padding: '5px 10px',
                        background: '#f8f9fa',
                        borderRadius: '5px'
                      }}>
                        📝 {registration.notes}
                      </p>
                    )}
                  </div>

                  {registration.registrationStatus === 'pending' && (
                    <div className="registration-actions">
                      <button
                        onClick={() => handleApprove(registration._id, user?.name)}
                        disabled={isProcessing}
                        className="approve-btn"
                      >
                        {isProcessing ? 'Processing...' : '✅ Approve'}
                      </button>
                      <button
                        onClick={() => handleReject(registration._id, user?.name)}
                        disabled={isProcessing}
                        className="reject-btn"
                      >
                        {isProcessing ? 'Processing...' : '❌ Reject'}
                      </button>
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

export default AdminEventDetails;