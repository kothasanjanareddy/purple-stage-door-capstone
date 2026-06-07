import { useEffect, useState } from 'react';
import axios from 'axios';
import '../../src/assets/css/Announcement.css'; // Import the CSS file
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext"; // UserContext for role checks

const Announcements = () => {
  const { user } = useUser(); // Get current user
  const isAdmin = user?.role === "admin";

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/announcements`);

      console.log('API Response:', res.data);

      const announcementsData = Array.isArray(res.data) ? res.data : 
                        res.data.announcements ? res.data.announcements : 
                        res.data.data ? res.data.data : [];

      setAnnouncements(announcementsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching announcements:', err);
      setError('Failed to load announcements');
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdate = (id) => {
    navigate(`/announcement-update/${id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this Announcement?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("authToken"); // example, depends on your auth setup

      await axios.delete(`${API_URL}/announcements/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Remove deleted announcement from state
      setAnnouncements(announcements.filter(announcement => announcement._id !== id));

      alert("Announcement deleted successfully!");
    } catch (error) {
      console.error("Error deleting announcement:", error);
      alert("Failed to delete announcement. Make sure you have the right permissions.");
    }
  };

  if (loading) {
    return (
      <div className="announcements-page">
        <div className="loading-message fade-in">
          <div className="loading-spinner"></div>
          Loading announcements...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="announcements-page">
        <div className="error-message fade-in">
          ⚠️ Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="announcements-page">
      {/* Page Header */}
      <div className="page-header fade-in">
        <h5 className="center-align purple-text">
          <b>ANNOUNCEMENTS</b>
        </h5>
        <p className="page-subtitle">All the updates are posted here!</p>
      </div>

      <div className="announcements-container">
        {/* Announcements Header with Refresh Button */}
        <div className="announcements-header">
          <div>
            <h5 style={{ color: "#2c3e50", margin: 0 }}>
              {announcements.length} Announcement
              {announcements.length !== 1 ? "s" : ""} Found
            </h5>
          </div>
          <button
            onClick={fetchAnnouncements}
            className="refresh-btn hover-lift"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Refreshing...
              </>
            ) : (
              "🔄 Refresh Announcements"
            )}
          </button>
        </div>

        {/* Announcements Grid */}
        {!Array.isArray(announcements) || announcements.length === 0 ? (
          <div className="no-announcements-message fade-in">
            <h5>📅 No Announcements Available</h5>
            <p>Check back later for upcoming announcements and activities!</p>
          </div>
        ) : (
          <div className="announcements-grid">
            {announcements.map((announcement, index) => (
              <div  key={announcement._id}  className="announcement-card hover-glow fade-in"  style={{ animationDelay: `${index * 0.1}s` }}>
                {/* Only show buttons for admin/super-admin */}
                {isAdmin && (
                  <div className="announcement-actions">
                    <button className="action-btn update-btn" onClick={() => handleUpdate(announcement._id)}>
                      ✏️ Edit
                    </button>
                    <button className="action-btn delete-btn" onClick={() => handleDelete(announcement._id)}>
                      🗑️ Delete
                    </button>
                  </div>
                )}

                {/* Announcement Title */}
                <h2 className="announcement-title">{announcement.title}</h2>

                {/* Announcement Details */}
                <div className="announcement-details">
                  <div className="announcement-detail">
                    <span className="detail-label">Details:</span>
                    <span>{announcement.content}</span>
                  </div>
                  <div className="announcement-detail">
                    <span className="detail-label">Posted By:</span>
                    <span>{announcement.name}</span>
                  </div>
                </div>

                {/* Announcement Time */}
                <div className="announcement-detail">
                  <span className="detail-label">
                    {announcement.updatedAt !== announcement.createdAt
                      ? "Updated At:"
                      : "Posted At:"}
                  </span>
                  <span>
                    {new Date(
                      announcement.updatedAt !== announcement.createdAt
                        ? announcement.updatedAt
                        : announcement.createdAt
                    ).toLocaleString()}
                  </span>
                </div>

                {/*Announcement Image */}
                {announcement.photo && (
                    <img
                      src={announcement.photo}
                      alt={announcement.title}
                      className="announcement-image"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Announcements;
