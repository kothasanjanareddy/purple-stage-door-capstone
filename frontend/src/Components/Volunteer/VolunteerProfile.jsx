/*This is VolunteerProfile Component that displays specific volunteer's profile */

import "../../assets/css/User.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import defaultImage from "../../assets/images/defaultImage.png";
import DisplayFormLink from "../Admin/DisplayFormLink";

const VolunteerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [volunteer, setVolunteer] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    photoVideoWaiver: false,
    injuryWaiver: false,
    studioCommunicationsWaiver: false,
    classAttireWaiver: false,
    monthlyNewsletter: false,
  });

  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [hours, setHours] = useState("");


  // Fetch volunteer profile data
  useEffect(() => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    const getVolunteerProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No access token found. Please sign in.");

        const endpoint =
          id && id !== "me"
            ? `${VITE_API_URL}/volunteers/${id}`
            : `${VITE_API_URL}/volunteers/me`;

        const response = await axiosInstance.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = response.data;
        if (data.dob) data.dob = new Date(data.dob).toISOString().split("T")[0];

        setVolunteer(data);
        setFormData({
          photoVideoWaiver: data.photoVideoWaiver || false,
          injuryWaiver: data.injuryWaiver || false,
          studioCommunicationsWaiver: data.studioCommunicationsWaiver || false,
          classAttireWaiver: data.classAttireWaiver || false,
          monthlyNewsletter: data.monthlyNewsletter || false,
        });
        setLoading(false);
      } catch (error) {
        console.error("Error fetching volunteer data:", error);
        setLoading(false);
      }
    };

    const fetchEvents = async () => {
      try {
        const res = await axiosInstance.get(`${VITE_API_URL}/events`);
        setEvents(res.data);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    

    getVolunteerProfile();
    fetchEvents();
  }, [id]);
  

  if (loading) return <div>Loading the Data...</div>;
  if (!volunteer) return <div>Volunteer not Found</div>;

  // Delete Action
  const handleDelete = () => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this volunteer?"
    );

    if (confirmDelete) {
      axiosInstance
        .delete(`${VITE_API_URL}/volunteers/${id}`)
        .then(() => {
          window.M.toast({
            html: "Volunteer deleted successfully!",
            classes: "green",
          });
          navigate("/volunteers");
        })
        .catch((error) => {
          console.error("Error deleting volunteer:", error);
          window.M.toast({
            html: "Failed to delete volunteer",
            classes: "red",
          });
        });
    }
  };

  // Update Consents
  const handleConsentUpdate = async (e) => {
    e.preventDefault();
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    try {
      await axiosInstance.put(
        `${VITE_API_URL}/volunteers/${volunteer._id}/consents`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );

      window.M.toast({
        html: "Consents updated successfully!",
        classes: "green",
      });
    } catch (error) {
      console.error("Error updating consents:", error);
      window.M.toast({ html: "Failed to update consents", classes: "red" });
    }
  };

  return (
    <>
      <br />
      <div className="container">
        <h5 className="center-align purple-text">VOLUNTEER PROFILE</h5>
        <br />

        {/* Profile Header */}
        <div className="row profile-top">
          <img
            src={volunteer.image || defaultImage}
            alt="Volunteer"
            className="user-img"
          />
          <div className="col s6">
            <div className="button-wrapper">
              <Link
                to="/volunteers"
                className="btn waves-effect waves-light purple-btn"
              >
                Back
              </Link>
              {(user?.role === "admin" || user?.role === "super-admin") && (
                <button
                  className="btn waves-effect waves-light purple-btn"
                  onClick={handleDelete}
                >
                  Delete Volunteer
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="card box-card">
          <div className="card-header">Profile Details</div>
          <div className="card-content">
            <p>
              <b>Name:</b> {volunteer.name}
            </p>
            <p>
              <b>Email:</b> {volunteer.email}
            </p>
            <p>
              <b>Phone:</b> {volunteer.phone}
            </p>
            <p>
              <b>Date of Birth:</b> {volunteer.dob}
            </p>
            <p>
              <b>T-Shirt Size:</b> {volunteer.tShirtSize}
            </p>
            <p>
              <b>Primary Contact:</b> {volunteer.primaryContact}
            </p>
            <p>
              <b>Additional Info:</b> {volunteer.anythingElse}
            </p>
          </div>

          <div className="card-action right-align">
            <Link
              to={`/volunteer-form/${volunteer._id}`}
              className="btn waves-effect waves-light purple-btn"
            >
              Edit Details
            </Link>
          </div>
        </div>

        <br></br>
        <br></br>

        {/* Pick Volunteering Time Slots Section */}
        <div className="card box-card">
          <div className="card-header">Pick Volunteering Time Slots</div><br></br><br></br>
          <div className="card-content">
            <p>
                Please fill out the form below to share your availability for volunteering. 
                This helps us schedule you for shifts based on your preferred time slots. 
                We’ll contact you when you’re needed!
            </p>
            <br />

            {/* Display the form link from database */}
            {/* Display the Google Form using your DisplayFormLink component */}
            <DisplayFormLink title="Volunteering Time Slots" />
            <br></br>
            <br></br>
            <p>If you could not find the Volunteer Questionnaire form during sign up below is the link.</p>
            <DisplayFormLink title="Volunteer Sign Up Questionnaire" />
            <br></br>
          </div>
        </div>
        <br></br><br></br>

        {/* Attendance Section */}
        <div className="card box-card">
          <div className="card-header">Attendance Records</div>
          <div className="card-content">
            <br></br>
            <p>
              Click the button to View your attendance history and add new
              attendance.
            </p>
          </div>

          {/* Attendance Button */}
          {user?.role === "volunteer" && (
            <div className="card-action right-align">
              <Link
                to="/attendance"
                className="btn waves-effect waves-light purple-btn"
              >
                View and Add Attendance
              </Link>
            </div>
          )}

          {/* Admins & Super-Admins can manage all attendance */}
          {["admin", "super-admin"].includes(user?.role) && (
            <div className="card-action right-align">
              <Link
                to="/attendance/manage"
                className="btn waves-effect waves-light purple-btn"
                style={{ marginLeft: "10px" }}
              >
                Manage Attendance
              </Link>
            </div>
          )}
        </div>

        <br></br>
        <br></br>

        {/* Volunteer Hours Section */}
        <div className="card box-card">
          <div className="card-header">Volunteer Hours</div>
          <div className="card-content">
            <p>Add or view your volunteer hours for registered events.</p>
            {/* Form for volunteers to input hours */}
            {user?.role === "volunteer" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const VITE_API_URL = import.meta.env.VITE_API_URL;
                    await axiosInstance.put(
                      `${VITE_API_URL}/volunteers/${volunteer._id}/hours`,
                      { eventId: selectedEvent, hours },
                      {
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem(
                            "accessToken"
                          )}`,
                        },
                      }
                    );
                    window.M.toast({
                      html: "Volunteer hours added successfully!",
                      classes: "green",
                    });
                    setSelectedEvent("");
                    setHours("");
                    window.location.reload();
                  } catch (error) {
                    console.error("Error updating volunteer hours:", error);
                    window.M.toast({
                      html: "Failed to add volunteer hours",
                      classes: "red",
                    });
                  }
                }}
              >
                {/* Dropdown of Events */}
                <div className="input-field" style={{ maxWidth: "300px" }}>
                  <select
                    className="browser-default"
                    name="event"
                    value={selectedEvent}
                    onChange={(e) => setSelectedEvent(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select an Event
                    </option>
                    {events.map((event) => (
                      <option key={event._id} value={event._id}>
                        {event.title}
                      </option>
                    ))}
                  </select>
                  <label className="active">Event</label>
                </div>

                {/* Hours Input */}
                <div className="input-field">
                  <input
                    type="number"
                    placeholder="Enter hours"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    required
                  />
                </div>

                <div className="card-action right-align">
                  <button
                    type="submit"
                    className="btn waves-effect waves-light purple-btn"
                  >
                    Add Hours
                  </button>
                </div>
              </form>
            )}
            {/* Display volunteer hours table */}
            {/* Display volunteer hours table */}
            {volunteer.volunteerHours && volunteer.volunteerHours.length > 0 ? (
              <table className="highlight responsive-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Hours</th>
                    <th>Date Added</th>
                    <th>Action</th> {/* New column for delete button */}
                  </tr>
                </thead>
                <tbody>
                  {volunteer.volunteerHours.map((entry, index) => (
                    <tr key={index}>
                      <td>
                        {entry.eventTitle ||
                          entry.eventId?.title ||
                          "Unknown Event"}
                      </td>
                      <td>{entry.hours}</td>
                      <td>{new Date(entry.dateAdded).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="btn-small red"
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "Are you sure you want to delete this entry?"
                              )
                            )
                              return;

                            try {
                              const VITE_API_URL = import.meta.env.VITE_API_URL;
                              await axiosInstance.delete(
                                `${VITE_API_URL}/volunteers/${volunteer._id}/hours/${entry._id}`,
                                {
                                  headers: {
                                    Authorization: `Bearer ${localStorage.getItem(
                                      "accessToken"
                                    )}`,
                                  },
                                }
                              );
                              window.M.toast({
                                html: "Entry deleted successfully",
                                classes: "green",
                              });

                              // Remove deleted entry from state without reloading
                              setVolunteer({
                                ...volunteer,
                                volunteerHours: volunteer.volunteerHours.filter(
                                  (v) => v._id !== entry._id
                                ),
                              });
                            } catch (err) {
                              console.error(err);
                              window.M.toast({
                                html: "Failed to delete entry",
                                classes: "red",
                              });
                            }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No volunteer hours recorded yet.</p>
            )}
            
          </div>
        </div>

        <br></br>
        <br></br>

        {/* Consents Section */}
        <div className="card box-card">
          <div className="card-header">Consents</div>
          <div className="card-content">
            {user?.role === "volunteer" ? (
              <form onSubmit={handleConsentUpdate}>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.photoVideoWaiver}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          photoVideoWaiver: e.target.checked,
                        })
                      }
                    />
                    <span>Photo/Video Waiver</span>
                  </label>
                </p>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.injuryWaiver}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          injuryWaiver: e.target.checked,
                        })
                      }
                    />
                    <span>Injury Waiver</span>
                  </label>
                </p>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.studioCommunicationsWaiver}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          studioCommunicationsWaiver: e.target.checked,
                        })
                      }
                    />
                    <span>Studio Communications Waiver</span>
                  </label>
                </p>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.classAttireWaiver}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          classAttireWaiver: e.target.checked,
                        })
                      }
                    />
                    <span>Class Attire Waiver</span>
                  </label>
                </p>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.monthlyNewsletter}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          monthlyNewsletter: e.target.checked,
                        })
                      }
                    />
                    <span>Monthly Newsletter</span>
                  </label>
                </p>

                <div className="card-action right-align">
                  <button
                    type="submit"
                    className="btn waves-effect waves-light purple-btn"
                  >
                    Update Consents
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p>
                  Photo/Video Waiver:{" "}
                  {volunteer.photoVideoWaiver ? "Yes" : "No"}
                </p>
                <p>Injury Waiver: {volunteer.injuryWaiver ? "Yes" : "No"}</p>
                <p>
                  Studio Communications Waiver:{" "}
                  {volunteer.studioCommunicationsWaiver ? "Yes" : "No"}
                </p>
                <p>
                  Class Attire Waiver:{" "}
                  {volunteer.classAttireWaiver ? "Yes" : "No"}
                </p>
                <p>
                  Monthly Newsletter:{" "}
                  {volunteer.monthlyNewsletter ? "Yes" : "No"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VolunteerProfile;
