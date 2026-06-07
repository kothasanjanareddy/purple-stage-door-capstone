// This file is a component (card) that gets added to MemberProfile Component 
// to display the invoice information stored for a member

import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { Link } from "react-router-dom";

const VITE_API_URL = import.meta.env.VITE_API_URL;

const MemberInvoice = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const res = await axiosInstance.get(`${VITE_API_URL}/invoice/myInvoices`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInvoices(res.data);
      } catch (err) {
        console.error("Failed to fetch member invoices:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const filteredInvoices = invoices.filter((inv) => {
    const event = inv.eventId?.title?.toLowerCase() || "";
    const status = inv.status?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return event.includes(query) || status.includes(query);
  });

  if (loading) return <div>Loading your invoices...</div>;

  return (
    <div className="container">
      <h5 className="center-align purple-text">Your Invoices</h5>
      <br />

      {/* Search bar */}
      <div
        className="row"
        style={{
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <div className="input-field" style={{ width: "300px" }}>
          <i className="material-icons prefix search-icon">search</i>
          <input
            type="text"
            placeholder="Search by event or status"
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
      </div>

      {/* Invoices Table */}
      <div className="card">
        <div className="card-content">
          <table className="striped responsive-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment Recorded Date</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr key={inv._id}>
                    <td>{inv.eventId?.title}</td>
                    <td>${inv.amount}</td>
                    <td>{inv.status}</td>
                    <td>
                      {inv.paymentRecordedDate
                        ? new Date(inv.paymentRecordedDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{inv.description || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="center-align">
                    No invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card-action ">
          <Link
            to="/member-profile/me"
            className="btn waves-effect waves-light purple-btn"
          >
            Back
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MemberInvoice;
