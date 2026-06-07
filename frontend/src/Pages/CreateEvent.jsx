import { useState } from 'react';
import axios from 'axios';
import '../../src/assets/css/Event.css'; // Import the same CSS file
import { useNavigate } from "react-router-dom";

// eslint-disable-next-line react/prop-types
const CreateEvent = ({ onEventCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    place: '',
    time: '',
    description: '',
    photo: '',
    registrationLink: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const API_URL = import.meta.env.VITE_API_URL;

      const response = await axios.post(`${API_URL}/events`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Success feedback
      alert('🎉 Event created successfully!');
      
      // Reset form
      setFormData({
        title: '',
        place: '',
        time: '',
        description: '',
        photo: '',
        registrationLink: ''
      });

      // Call callback if provided
      if (onEventCreated) {
        onEventCreated(response.data);
      }
      // Navigate to announcements page
      navigate("/event");
      
    } catch (error) {
      console.error('Error creating event:', error);
      if (error.response?.status === 401) {
        alert('🚫 You are not authorized to create events. Please login.');
      } else if (error.response?.status === 400) {
        alert(`❌ Validation error: ${error.response.data.message}`);
      } else {
        alert('❌ Failed to create event. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-page">
      {/* Page Header */}
      <div className="page-header fade-in">
        <h5 className="center-align purple-text"><b>CREATE NEW EVENT</b></h5>
        <p className="page-subtitle">Fill out the form below to create an amazing event</p>
      </div>

      {/* Form Container */}
      <div className="create-event-container fade-in">
        <h5 className="center-align purple-text"><b>Event Details</b></h5><br></br>
        
        <form onSubmit={handleSubmit} className="event-form">
          {/* Event Title */}
          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input 
              type="text" 
              name="title" 
              placeholder="Enter event title (e.g., Annual Theater Performance)" 
              value={formData.title} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">Location *</label>
            <input 
              type="text" 
              name="place" 
              placeholder="Enter venue/address (e.g., Community Center, Brampton)" 
              value={formData.place} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>

          {/* Date and Time */}
          <div className="form-group">
            <label className="form-label">Date & Time *</label>
            <input 
              type="datetime-local" 
              name="time" 
              value={formData.time} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea 
              name="description" 
              placeholder="Describe your event in detail... What can attendees expect?" 
              value={formData.description} 
              onChange={handleChange} 
              className="form-textarea"
              rows="5"
            />
          </div>

          {/* Photo URL */}
          <div className="form-group">
            <label className="form-label">Event Photo URL</label>
            <input 
              type="url" 
              name="photo" 
              placeholder="https://example.com/event-photo.jpg" 
              value={formData.photo} 
              onChange={handleChange} 
              className="form-input"
            />
          </div>

          {/* Registration Link */}
          <div className="form-group">
            <label className="form-label">Registration Link</label>
            <input 
              type="url" 
              name="registrationLink" 
              placeholder="https://example.com/register" 
              value={formData.registrationLink} 
              onChange={handleChange} 
              className="form-input"
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="submit-btn"
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Creating Event...
              </>
            ) : (
              '🎉 Create Event'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;