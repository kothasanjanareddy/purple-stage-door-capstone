//Allowing admins to view the invoices of members, add, edit or delete them and export list

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import { Link } from "react-router-dom";

const VITE_API_URL = import.meta.env.VITE_API_URL;

const ManageInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    memberId: "",
    eventId: "",
    amount: "",
    description: "",
    status: "Received",
  });
  const [searchQuery, setSearchQuery] = useState("");

  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axiosInstance.get(`${VITE_API_URL}/invoice`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
    fetchEvents();
    fetchMembers();
  }, []);

  //for dropdown list
  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axiosInstance.get(`${VITE_API_URL}/events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data);
    } catch (err) {
      console.error("Failed to load events:", err);
    }
  };

  const fetchMembers = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axiosInstance.get(`${VITE_API_URL}/members`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(res.data);
    } catch (err) {
      console.error("Failed to load members:", err);
    }
  };

  // Create a new invoice
  const handleAddInvoice = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      await axiosInstance.post(`${VITE_API_URL}/invoice`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      window.M.toast({ html: "Invoice added successfully!", classes: "green" });
      setFormData({
        memberId: "",
        eventId: "",
        amount: "",
        description: "",
        status: "Received",
      });
      fetchInvoices();
    } catch (err) {
      console.error(err);
      window.M.toast({ html: "Failed to add invoice", classes: "red" });
    }
  };

  // Update invoice
  const handleSave = async (id) => {
    try {
      const token = localStorage.getItem("accessToken");

      await axiosInstance.put(`${VITE_API_URL}/invoice/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      window.M.toast({
        html: "Invoice updated successfully!",
        classes: "green",
      });
      setEditingId(null);
      setFormData({
        memberId: "",
        eventId: "",
        amount: "",
        description: "",
        status: "Received",
      });
      fetchInvoices();
    } catch (err) {
      console.error(err);
      window.M.toast({ html: "Failed to update invoice", classes: "red" });
    }
  };

  // Delete invoice
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this invoice?"))
      return;
    try {
      const token = localStorage.getItem("accessToken");
      await axiosInstance.delete(`${VITE_API_URL}/invoice/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      window.M.toast({ html: "Invoice deleted!", classes: "green" });
      fetchInvoices();
    } catch (err) {
      console.error(err);
      window.M.toast({ html: "Failed to delete invoice", classes: "red" });
    }
  };

  // Export Excel
  const handleExport = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axiosInstance.get(
        `${VITE_API_URL}/invoice/export`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "InvoicesList.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.M.toast({
        html: "Invoices exported successfully! Check Downloads folder.",
        classes: "green",
      });
    } catch (error) {
      console.error(error);
      window.M.toast({ html: "Failed to export invoices", classes: "red" });
    }
  };

  // Filter invoices by member name, event, or email
  const filteredInvoices = invoices.filter((inv) => {
    const member = inv.memberId?.name?.toLowerCase() || "";
    const email = inv.memberId?.email?.toLowerCase() || "";
    const event = inv.eventId?.title?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return (
      member.includes(query) || email.includes(query) || event.includes(query)
    );
  });

  if (loading) return <div>Loading invoices...</div>;

  return (
    <div className="container">
      <h5 className="center-align purple-text">Manage Invoices</h5>
      <br />

      {/* Add or Edit Invoice Form */}
      <div className="card">
        <div className="card-content">
          <h6><b>{editingId ? "Edit Invoice" : "Add New Invoice"}</b></h6>

          <div className="row">
            {/* Member Dropdown */}
            <div className="input-field col s4">
              <select
                value={formData.memberId}
                onChange={(e) =>
                  setFormData({ ...formData, memberId: e.target.value })
                }
                className="browser-default"
                disabled={!!editingId}
               >
                <option value="" disabled>
                  Select Member
                </option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Event Dropdown */}
            <div className="input-field col s4">
              <select
                value={formData.eventId}
                onChange={(e) =>
                  setFormData({ ...formData, eventId: e.target.value })
                }
                className="browser-default"
              >
                <option value="" disabled>
                  Select Event
                </option>
                {events.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div className="input-field col s2">
              <input
                type="number"
                placeholder="Amount"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
              />
            </div>

            {/* Description */}
            <div className="input-field col s2">
              <input
                type="text"
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div className="col s12 right-align" style={{ marginTop: "10px" }}>
              {editingId ? (
                <>
                  <button
                    onClick={() => handleSave(editingId)}
                    className="btn green"
                    style={{ marginRight: "10px" }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setFormData({
                        memberEmail: "",
                        eventId: "",
                        amount: "",
                        description: "",
                        status: "Received",
                      });
                    }}
                    className="btn red"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button onClick={handleAddInvoice} className="btn purple-btn">
                  Add
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Search and Export */}
      <div
        className="row"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div className="input-field" style={{ width: "300px" }}>
          <i className="material-icons prefix search-icon">search</i>
          <input
            type="text"
            placeholder="Search invoices"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="browser-default"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              marginTop: "10px",
              marginBottom: "20px",
            }}
          />
        </div>

        {["staff", "admin"].includes(user?.role) && (
          <button
            onClick={handleExport}
            className="btn waves-effect waves-light purple-btn"
            style={{ height: "42px" }}
          >
            Export Data
          </button>
        )}
      </div>

      {/* Invoices Table */}
      <table className="striped responsive-table">
        <thead>
          <tr>
            <th>Member</th>
            <th>Email</th>
            <th>Event</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Payment Recorded Date</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredInvoices.length > 0 ? (
            filteredInvoices.map((inv) => (
              <tr key={inv._id}>
                <td>{inv.memberId?.name}</td>
                <td>{inv.memberId?.email}</td>
                <td>{inv.eventId?.title}</td>

                {/* Inline editing fields */}
                {editingId === inv._id ? (
                  <>
                    <td>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData({ ...formData, amount: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                        className="browser-default"
                      >
                        <option value="Received">Received</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </td>
                    <td>
                      {inv.paymentRecordedDate
                        ? new Date(inv.paymentRecordedDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>
                      <button
                        className="btn green"
                        onClick={() => handleSave(inv._id)}
                      >
                        Save
                      </button>
                      <button
                        className="btn grey"
                        style={{ marginLeft: "6px" }}
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>${inv.amount}</td>
                    <td>{inv.status}</td>
                    <td>
                      {inv.paymentRecordedDate
                        ? new Date(inv.paymentRecordedDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{inv.description}</td>
                    <td>
                      <button
                        className="btn purple"
                        onClick={() => {
                          setEditingId(inv._id);
                          setFormData({
                            memberId: inv.memberId?._id || "",
                            eventId: inv.eventId?._id || "",
                            amount: inv.amount || "",
                            description: inv.description || "",
                            status: inv.status || "Received",
                          });
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="btn red"
                        style={{ marginLeft: "6px" }}
                        onClick={() => handleDelete(inv._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="center-align">
                No invoices found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <br />
      <Link to="/members" className="btn waves-effect waves-light purple-btn">
        Back
      </Link>
    </div>
  );
};

export default ManageInvoices;
