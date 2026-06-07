import { useState, useEffect } from "react";
import axios from "axios";
import "../../src/assets/css/Announcement.css";
import { useParams, useNavigate } from "react-router-dom";

// eslint-disable-next-line react/prop-types
const UpdateAnnouncement = ({ onAnnouncementUpdated }) => {
  const { id } = useParams(); // event ID from URL
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    name: "",
    photo: ""
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL;

  // Fetch existing Announcement data
  useEffect(() => {
    axios
      .get(`${API_URL}/announcements/${id}`)
      .then((res) => {
        setFormData(res.data); // fill form with existing Announcement data
        setError(null);
      })
      .catch(() => setError("Failed to load details"))
      .finally(() => setFetching(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.put(
        `${API_URL}/announcements/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      alert("✅ Announcement updated successfully!");
      if (onAnnouncementUpdated) {
        onAnnouncementUpdated(response.data);
      }
      navigate("/announcements"); // redirect back to announcements list
    } catch (error) {
      console.error("Error updating announcement:", error);
      if (error.response?.status === 401) {
        alert("🚫 You are not authorized. Please login.");
      } else if (error.response?.status === 400) {
        alert(`❌ Validation error: ${error.response.data.message}`);
      } else {
        alert("❌ Failed to update announcement. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading">⏳ Loading Announcement details...</div>;
  if (error) return <div className="error">⚠️ {error}</div>;

  return (
    <div className="create-announcement-page">
      <div className="page-header fade-in">
        <h5 className="center-align purple-text"><b>UPDATE ANNOUNCEMENT</b></h5>
        <p className="page-subtitle">
          Modify the details below to update Announcement
        </p>
      </div>

      <div className="create-announcement-container fade-in">
        <h5 className="center-align purple-text"><b>Edit Announcement Details</b></h5><br></br>

        <form onSubmit={handleSubmit} className="announcement-form">
          {/* Announcement Title */}
          <div className="form-group">
            <label className="form-label">Announcement Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              className="form-textarea"
              rows="5"
            />
          </div>

          {/* Posted by */}
          <div className="form-group">
            <label className="form-label">Announcement Posted By </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Photo URL */}
          <div className="form-group">
            <label className="form-label">Announcement Photo URL</label>
            <input
              type="url"
              name="photo"
              value={formData.photo}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Updating Announcement...
              </>
            ) : (
              "🔄 Update Announcement"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateAnnouncement;

