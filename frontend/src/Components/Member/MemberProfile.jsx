import "../../assets/css/User.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import defaultImage from "../../assets/images/defaultImage.png";

const MemberProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    photoVideoWaiver: false,
    injuryWaiver: false,
    studioCommunicationsWaiver: false,
    paymentsWaiver: false,
    monthlyNewsletter: false,
  });

  

  // Fetch member profile data
  useEffect(() => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    const getMemberProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No access token found. Please sign in.");

        const endpoint =
          id && id !== "me"
            ? `${VITE_API_URL}/members/${id}`
            : `${VITE_API_URL}/members/me`;

        const response = await axiosInstance.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const memberData = response.data;

        if (memberData.dob) {
          memberData.dob = new Date(memberData.dob).toISOString().split("T")[0];
        }

        setMember(memberData);
        setFormData({
          photoVideoWaiver: memberData.photoVideoWaiver || false,
          injuryWaiver: memberData.injuryWaiver || false,
          studioCommunicationsWaiver:
            memberData.studioCommunicationsWaiver || false,
          paymentsWaiver: memberData.paymentsWaiver || false,
          monthlyNewsletter: memberData.monthlyNewsletter || false,
        });

        setLoading(false);
      } catch (error) {
        console.error("Error fetching member data:", error);
        setLoading(false);
      }
    };

    getMemberProfile();
  }, [id]);



  if (loading) return <div>Loading the Data...</div>;
  if (!member) return <div>Member not Found</div>;

  // Delete action
  const handleDelete = () => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (confirmDelete) {
      axiosInstance
        .delete(`${VITE_API_URL}/members/${id}`)
        .then(() => {
          window.M.toast({
            html: "Member deleted successfully!",
            classes: "green",
          });
          navigate("/members");
        })
        .catch((error) => {
          console.error("Error deleting member:", error);
          window.M.toast({ html: "Failed to delete member", classes: "red" });
        });
    }
  };

  // Update consents
  const handleConsentUpdate = async (e) => {
    e.preventDefault();
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    try {
      await axiosInstance.put(
        `${VITE_API_URL}/members/${member._id}/consents`,
        formData,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
        }
      );

      window.M.toast({ html: "Consents updated successfully!", classes: "green" });
    } catch (error) {
      console.error("Error updating consents:", error);
      window.M.toast({ html: "Failed to update consents", classes: "red" });
    }
  };

  return (
    <>
      <br />
      <div className="container">
        <h5 className="center-align purple-text">MEMBER PROFILE</h5>
        <br />

        {/* Profile Header */}
        <div className="row profile-top">
          <img
            src={member.image || defaultImage}
            alt="Member"
            className="user-img"
          />
          <div className="col s6">
            <div className="button-wrapper">
              <Link
                to="/members"
                className="btn waves-effect waves-light purple-btn"
              >
                Back
              </Link>
              {(user?.role === "admin" || user?.role === "super-admin") && (
                <button
                  className="btn waves-effect waves-light purple-btn"
                  onClick={handleDelete}
                >
                  Delete Member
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
              <b>Name:</b> {member.name}
            </p>
            <p>
              <b>Email:</b> {member.email}
            </p>
            <p>
              <b>Phone:</b> {member.phone}
            </p>
            <p>
              <b>Date of Birth:</b> {member.dob}
            </p>
            <p>
              <b>T-Shirt Size:</b> {member.tShirtSize}
            </p>
            <p>
              <b>Primary Contact:</b> {member.primaryContact}
            </p>
            <p>
              <b>Emergency Contact Name:</b> {member.emergencyContact?.name}
            </p>
            <p>
              <b>Emergency Contact Phone:</b> {member.emergencyContact?.phone}
            </p>
            <p>
              <b>Emergency Contact Relationship:</b>{" "}
              {member.emergencyContact?.relationship}
            </p>
            <p>
              <b>Additional Info:</b> {member.anythingElse}
            </p>
          </div>
          <div className="card-action right-align">
            <Link
              to={`/member-form/${member._id}`}
              className="btn waves-effect waves-light purple-btn"
            >
              Edit Details
            </Link>
          </div>
        </div>

        <br></br>
        <br></br>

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
          {user?.role === "member" && (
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

        {/* Invoice Section */}
        <div className="card box-card">
          <div className="card-header">Invoices</div>
          <div className="card-content">
            <br />
            <p>
              View your invoices and payment records. 
            </p>
          </div>

          {/* For Members: only view their own invoices */}
          {["member"].includes(user?.role) && (
            <div className="card-action right-align">
              <Link to="/invoice/myInvoice" className="btn waves-effect waves-light purple-btn" style={{ marginLeft: "10px" }}>
                Your Events Invoices
              </Link>
            </div>
          )}

          {/* For Admins & Super-Admins: manage all invoices */}
          {["admin", "super-admin"].includes(user?.role) && (
            <div className="card-action right-align">
              <Link to="/invoices/manage" className="btn waves-effect waves-light purple-btn" style={{ marginLeft: "10px" }}>
                Manage Invoices
              </Link>
            </div>
          )}
        </div>
       


        <br></br>
        <br></br>

        {/* Consents Section */}
        <div className="card box-card">
          <div className="card-header">Consents</div>
          <div className="card-content">
            {user?.role === "member" ? (
              <form onSubmit={handleConsentUpdate}>
                {[
                  { label: "Photo/Video Waiver", key: "photoVideoWaiver" },
                  { label: "Injury Waiver", key: "injuryWaiver" },
                  {
                    label: "Studio Communications Waiver",
                    key: "studioCommunicationsWaiver",
                  },
                  { label: "Payments Waiver", key: "paymentsWaiver" },
                  { label: "Monthly Newsletter", key: "monthlyNewsletter" },
                ].map((item) => (
                  <p key={item.key}>
                    <label>
                      <input
                        type="checkbox"
                        checked={formData[item.key]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [item.key]: e.target.checked,
                          })
                        }
                      />
                      <span>{item.label}</span>
                    </label>
                  </p>
                ))}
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
                  Photo/Video Waiver: {member.photoVideoWaiver ? "Yes" : "No"}
                </p>
                <p>Injury Waiver: {member.injuryWaiver ? "Yes" : "No"}</p>
                <p>
                  Studio Communications Waiver:{" "}
                  {member.studioCommunicationsWaiver ? "Yes" : "No"}
                </p>
                <p>Payments Waiver: {member.paymentsWaiver ? "Yes" : "No"}</p>
                <p>
                  Monthly Newsletter: {member.monthlyNewsletter ? "Yes" : "No"}
                </p>
              </>
            )}
          </div>
        </div>
        <br />
      </div>
    </>
  );
};

export default MemberProfile;
