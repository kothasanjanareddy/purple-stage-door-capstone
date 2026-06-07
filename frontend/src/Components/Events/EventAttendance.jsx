//Allowing members and volunteers to update and input their attendance

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import { Link } from "react-router-dom";

const VITE_API_URL = import.meta.env.VITE_API_URL;

const AttendanceForm = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const userAuthId = user?.id;
  

  // Fetch all events (protected)
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axiosInstance.get(`${VITE_API_URL}/events`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEvents(res.data);
        console.log("Fetched events:", res.data);
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvents();
  }, []);

  // Fetch user’s attendance records
  useEffect(() => {
    if (!userAuthId) return;

    const fetchAttendance = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axiosInstance.get(
          `${VITE_API_URL}/attendance/user/${userAuthId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAttendance(res.data);
      } catch (err) {
        console.error("Error fetching attendance:", err);
      }
    };
    fetchAttendance();
  }, [userAuthId]);

  // Handle Check In
  const handleCheckIn = async () => {
    if (!selectedEvent) {
      window.M.toast({ html: "Please select an event!", classes: "red" });
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(
        `${VITE_API_URL}/attendance/checkin`,
        { userAuthId, eventId: selectedEvent, description },
        { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` } }
      );
      window.M.toast({ html: "Checked in successfully!", classes: "green" });
      // Refresh attendance
      setDescription("");
      const res = await axiosInstance.get(
        `${VITE_API_URL}/attendance/user/${userAuthId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` } }
      );
      setAttendance(res.data);
    } catch (err) {
      console.error("Check-in error:", err);
      window.M.toast({
        html: err.response?.data?.message || "Error during check-in",
        classes: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Check Out
  const handleCheckOut = async () => {
    if (!selectedEvent) {
      window.M.toast({ html: "Please select an event!", classes: "red" });
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(
        `${VITE_API_URL}/attendance/checkout`,
        { userAuthId, eventId: selectedEvent },
        { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` } }
      );
      window.M.toast({ html: "Checked out successfully!", classes: "green" });
      // Refresh attendance
      const res = await axiosInstance.get(
        `${VITE_API_URL}/attendance/user/${userAuthId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` } }
      );
      setAttendance(res.data);
    } catch (err) {
      console.error("Check-out error:", err);
      window.M.toast({
        html: err.response?.data?.message || "Error during check-out",
        classes: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <br />
      <h5 className="center-align purple-text">Event Attendance</h5>
      <br />

      <div className="input-field">
        <select
          id="eventSelect"
          className="browser-default"
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
        >
          <option value="">-- Choose an Event --</option>
          {events.map((event) => (
            <option key={event._id} value={event._id}>
              {event.title || "Unnamed Event"}
            </option>
          ))}
        </select>
      </div><br></br>

      <div className="input-field">
        <textarea
          id="description"
          className="materialize-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add any notes or additional info..."
        ></textarea>
        <label htmlFor="description" className="active">
          Description (optional)
        </label>
      </div>

      <div className="button-group">
        <button
          className="btn waves-effect waves-light purple-btn"
          onClick={handleCheckIn}
          disabled={loading}
          style={{ width: "300px", textAlign: "center" }}
        >
          Check In
        </button>
        <button
          className="btn waves-effect waves-light grey"
          onClick={handleCheckOut}
          disabled={loading}
          style={{ width: "300px", textAlign: "center", borderRadius:"60px" }}
        >
          Check Out
        </button>
      </div>

      <br />
      <h6 className="purple-text">My Attendance History</h6>
      <table className="striped responsive-table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Checked In</th>
            <th>Checked Out</th>
            <th>Other Information</th>
          </tr>
        </thead>
        <tbody>
          {attendance.length > 0 ? (
            attendance.map((record) =>
              record.sessions.map((s, idx) => (
                <tr key={record._id + idx}>
                  <td>{record.eventId?.title || "—"}</td>
                  <td>
                    {s.checkedInAt
                      ? new Date(s.checkedInAt).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    {s.checkedOutAt
                      ? new Date(s.checkedOutAt).toLocaleString()
                      : "—"}
                  </td>
                  <td>{s.description || "—"}</td>
                </tr>
              ))
            )
          ) : (
            <tr>
              <td colSpan="3" className="center-align">
                No attendance records yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <br></br>
      <Link
        to="/member-profile/me"
        className="btn waves-effect waves-light purple-btn "
        style={{ width: "300px", textAlign: "center" }}
      >
        Back
      </Link>
    </div>
  );
};

export default AttendanceForm;
