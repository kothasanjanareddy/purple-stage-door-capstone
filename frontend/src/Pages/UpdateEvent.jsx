import { useState, useEffect } from "react";
import axios from "axios";
import "../../src/assets/css/Event.css";
import { useParams, useNavigate } from "react-router-dom";

// eslint-disable-next-line react/prop-types
const UpdateEvent = ({ onEventUpdated }) => {
  const { id } = useParams(); // event ID from URL
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    place: "",
    time: "",
    description: "",
    photo: "",
    registrationLink: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL;

  // Fetch existing event data
  useEffect(() => {
    axios
      .get(`${API_URL}/events/${id}`)
      .then((res) => {
        setFormData(res.data); // fill form with existing event data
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
        `${API_URL}/events/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      alert("✅ Event updated successfully!");
      if (onEventUpdated) {
        onEventUpdated(response.data);
      }
      navigate("/event"); // redirect back to events list
    } catch (error) {
      console.error("Error updating event:", error);
      if (error.response?.status === 401) {
        alert("🚫 You are not authorized. Please login.");
      } else if (error.response?.status === 400) {
        alert(`❌ Validation error: ${error.response.data.message}`);
      } else {
        alert("❌ Failed to update event. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading">⏳ Loading event details...</div>;
  if (error) return <div className="error">⚠️ {error}</div>;

  return (
    <div className="create-event-page">
      <div className="page-header fade-in">
        <h5 className="center-align purple-text"><b>UPDATE EVENT</b></h5>
        <p className="page-subtitle">
          Modify the details below to update your event
        </p>
      </div>

      <div className="create-event-container fade-in">
        <h5 className="center-align purple-text"><b>Edit Event Details</b></h5><br></br>

        <form onSubmit={handleSubmit} className="event-form">
          {/* Event Title */}
          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              type="text"
              name="title"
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
              value={formData.time ? formData.time.slice(0, 16) : ""}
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
              value={formData.registrationLink}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Updating Event...
              </>
            ) : (
              "🔄 Update Event"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateEvent;
