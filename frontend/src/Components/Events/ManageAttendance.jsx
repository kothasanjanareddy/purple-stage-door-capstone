//Allowing admins to view the attendance of all the members and volunteers and edit the description, export list

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import { Link } from "react-router-dom";

const VITE_API_URL = import.meta.env.VITE_API_URL;

const ManageAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editSession, setEditSession] = useState({ description: "", checkedInAt: "", checkedOutAt: "" });
  const [searchQuery, setSearchQuery] = useState("");

  const user = JSON.parse(localStorage.getItem("user")); //user logged in

  // Fetch all attendance
  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axiosInstance.get(`${VITE_API_URL}/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Start editing a record
  const handleEdit = (record, session) => {
    setEditingId(record._id);
    setEditSession({
      description: session.description || "",
      sessionIndex: record.sessions.indexOf(session),
    });
  };

  // Save changes
  const handleSave = async (recordId) => {
    try {
      const token = localStorage.getItem("accessToken");
      const record = attendance.find((r) => r._id === recordId);
      const updatedSessions = [...record.sessions];

      updatedSessions[editSession.sessionIndex] = {
        ...updatedSessions[editSession.sessionIndex],
        description: editSession.description,
      };

      await axiosInstance.put(
        `${VITE_API_URL}/attendance/${recordId}`,
        { sessions: updatedSessions },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      window.M.toast({ html: "Attendance updated!", classes: "green" });
      setEditingId(null);
      fetchAttendance();
    } catch (err) {
      console.error(err);
      window.M.toast({ html: "Failed to update attendance", classes: "red" });
    }
  };

  // Filter attendance by user or event name
  const filteredAttendance = attendance.filter((record) => {
    const userName = record.userAuthId?.name?.toLowerCase() || "";
    const userEmail = record.userAuthId?.email?.toLowerCase() || "";
    const eventTitle = record.eventId?.title?.toLowerCase() || "";
    const role = record.userAuthId?.role?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return (
      userName.includes(query) ||
      userEmail.includes(query) ||
      eventTitle.includes(query) ||
      role.includes(query)
    );
  });

  const handleExport = async () => {
        try {
            const response = await axiosInstance.get('/attendance/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'AttendanceList.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.M.toast({ html: "Attendance List downloaded Successfully. Check your Downloads Folder!", classes: "green" });
        } catch (error) {
            console.error('Export failed:', error.message);
            window.M.toast({ html: "Error exporting Attendance Data. Please try again later!", classes: "red" });
        }
    };

  if (loading) return <div>Loading attendance...</div>;

  return (
    <div className="container">
      <h5 className="center-align purple-text">Manage Attendance</h5>
      <br></br>

      <div className="row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between",}}>
        {/* Search bar */}
        <div className="input-field" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <i className="material-icons prefix search-icon">search</i>
          <input type="text" placeholder="Search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="browser-default" style={{ width: "300px", padding: "10px", borderRadius: "6px", border: "1px solid #ccc", marginTop:"10px", marginBottom: "20px",}}/>
        </div>

        {/* Export button */}
        {user && user.role === "admin" && (
          <button onClick={handleExport} className="btn waves-effect waves-light purple-btn" style={{ marginTop: "10px", height: "42px", width: "250px", }}>
            Export Data
          </button>
        )}
      </div>

      <br />
      <br />

      <table className="striped responsive-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Event</th>
            <th>Check-In</th>
            <th>Check-Out</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredAttendance.length > 0 ? (
            filteredAttendance.map((record) =>
              record.sessions.map((session, idx) => (
                <tr key={record._id + idx}>
                  <td>{record.userAuthId?.name || record.userAuthId?.email}</td>
                  <td>{record.userAuthId?.role}</td>
                  <td>{record.eventId?.title}</td>
                  <td>
                    {session.checkedInAt
                      ? new Date(session.checkedInAt).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    {session.checkedOutAt
                      ? new Date(session.checkedOutAt).toLocaleString()
                      : "—"}
                  </td>

                  {editingId === record._id &&
                  editSession.sessionIndex === idx ? (
                    <>
                      <td>
                        <input
                          type="text"
                          value={editSession.description}
                          onChange={(e) =>
                            setEditSession({
                              ...editSession,
                              description: e.target.value,
                            })
                          }
                        />
                      </td>
                      <td>
                        <button
                          className="btn green"
                          onClick={() => handleSave(record._id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn red"
                          style={{ marginLeft: "5px" }}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{session.description || "—"}</td>
                      <td>
                        <button
                          className="btn purple"
                          onClick={() => handleEdit(record, session)}
                        >
                          Edit
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )
          ) : (
            <tr>
              <td colSpan="6" className="center-align">
                No attendance records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <br />
      <Link
        to="/volunteers"
        className="btn waves-effect waves-light purple-btn"
      >
        Back
      </Link>
    </div>
  );
};

export default ManageAttendance;
