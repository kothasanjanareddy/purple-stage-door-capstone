import { useState } from 'react';
import axios from 'axios';
import '../../src/assets/css/Announcement.css'; // Import the same CSS file
import { useNavigate } from "react-router-dom";

// eslint-disable-next-line react/prop-types
const CreateAnnouncement = ({ onAnnouncementCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const API_URL = import.meta.env.VITE_API_URL;

      const response = await axios.post(`${API_URL}/announcements`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Success feedback
      alert('🎉 Announcement created successfully!');
      
      // Reset form
      setFormData({
        title: '',
        content: '',
        name: '',
        photo: ''
      });

      // Call callback if provided
      if (onAnnouncementCreated) {
        onAnnouncementCreated(response.data);
      }
      // Navigate to announcements page
      navigate("/announcements");
      
    } catch (error) {
      console.error('Error creating announcement:', error);
      if (error.response?.status === 401) {
        alert('🚫 You are not authorized to create announcements. Please login.');
      } else if (error.response?.status === 400) {
        alert(`❌ Validation error: ${error.response.data.message}`);
      } else {
        alert('❌ Failed to create announcement. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-announcement-page">
      {/* Page Header */}
      <div className="page-header fade-in">
        <h5 className="center-align purple-text"><b>POST NEW ANNOUNCEMENT</b></h5>
        <p className="page-subtitle">Fill out the form below to post an announcement</p>
      </div>

      {/* Form Container */}
      <div className="create-announcement-container fade-in">
        <h5 className="center-align purple-text"><b>Announcement Details</b></h5><br></br>
        
        <form onSubmit={handleSubmit} className="announcement-form">
          {/* Announcement Title */}
          <div className="form-group">
            <label className="form-label">Announcement Title *</label>
            <input type="text" name="title" placeholder="Enter Announcement Title " value={formData.title} 
              onChange={handleChange} 
              required className="form-input"
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea name="content" placeholder="Post the updates and information here..." value={formData.content} onChange={handleChange} required
                className="form-textarea"  
            />
          </div>

          {/* Posted By */}
          <div className="form-group">
            <label className="form-label">Posted By *</label>
            <input type="text" name="name" placeholder="Your Name" value={formData.name} onChange={handleChange} 
              required className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Announcement Photo URL</label>
            <input 
              type="url" 
              name="photo" 
              placeholder="https://example.com/announcement-photo.jpg" 
              value={formData.photo} 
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
                Creating Announcement...
              </>
            ) : (
              '🎉 Create Announcement'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAnnouncement;