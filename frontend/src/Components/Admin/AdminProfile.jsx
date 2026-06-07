/* This is the AdminProfile Component that displays a specific admin's profile */

import "../../assets/css/User.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import defaultImage from "../../assets/images/defaultImage.png";

const AdminProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user")); // currently logged-in user

  const [formData, setFormData] = useState({
    photoVideoWaiver: false,
    injuryWaiver: false,
  });

  // Fetch admin profile data
  useEffect(() => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    const getAdminProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No access token found. Please sign in.");

        const endpoint =
          id && id !== "me"
            ? `${VITE_API_URL}/admins/${id}`
            : `${VITE_API_URL}/admins/me`;

        const response = await axiosInstance.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const adminData = response.data;

        if (adminData.dob) {
          adminData.dob = new Date(adminData.dob).toISOString().split("T")[0];
        }

        setAdmin(adminData);
        setFormData({
          photoVideoWaiver: adminData.photoVideoWaiver || false,
          injuryWaiver: adminData.injuryWaiver || false,
        });
        setLoading(false);
      } catch (error) {
        console.error("Error fetching admin data:", error);
        setLoading(false);
      }
    };

    getAdminProfile();
  }, [id]);

  if (loading) return <div>Loading the Data...</div>;
  if (!admin) return <div>Admin not Found</div>;

  // Delete Action
  const handleDelete = () => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this admin/staff?"
    );

    if (confirmDelete) {
      axiosInstance
        .delete(`${VITE_API_URL}/admins/${id}`)
        .then(() => {
          window.M.toast({
            html: "Admin deleted successfully!",
            classes: "green",
          });
          navigate("/admins");
        })
        .catch((error) => {
          const message =
            error.response?.data?.message || "Unexpected error occurred!";
          window.M.toast({ html: `Error: ${message}`, classes: "red" });
        });
    }
  };

  // Update Consents
  const handleConsentUpdate = async (e) => {
    e.preventDefault();
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    try {
      await axiosInstance.put(
        `${VITE_API_URL}/admins/${admin._id}/consents`,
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
        <h5 className="center-align purple-text">ADMIN/STAFF PROFILE</h5>
        <br />

        {/* Profile Header */}
        <div className="row profile-top">
          <img
            src={admin.image || defaultImage}
            alt="Admin"
            className="user-img"
          />

          <div className="col s6">
            <div className="button-wrapper">
              <Link
                to="/admins"
                className="btn waves-effect waves-light purple-btn"
              >
                Back
              </Link>

              {user?.role === "admin" && (
                <button
                  className="btn waves-effect waves-light purple-btn"
                  onClick={handleDelete}
                >
                  Delete Admin/Staff
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="card box-card">
          <div className="card-header">Profile Details</div>
          <div className="card-content">
            <p><b>Name:</b> {admin.name}</p>
            <p><b>Email:</b> {admin.email}</p>
            <p><b>Phone:</b> {admin.phone}</p>
            <p className="role"><b>Role:</b> {admin.userAuthId?.role}</p>
            <p><b>Date of Birth:</b> {admin.dob}</p>
            <p><b>T-Shirt Size:</b> {admin.tShirtSize}</p>
            <p><b>Primary Contact:</b> {admin.primaryContact}</p>
            <p><b>Additional Info:</b> {admin.anythingElse}</p>
          </div>

          {/* Edit Button */}
          <div className="card-action right-align">
            <Link
              to={`/admin-form/${admin._id}`}
              className="btn waves-effect waves-light purple-btn"
            >
              Edit Details
            </Link>
          </div>
        </div>

        {/* Consents Section */}
        <div className="card box-card">
          <div className="card-header">Consents</div>
          <div className="card-content">
            {(user?.role === "admin" ||
              (user?.role === "staff")) ? (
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
                  {admin.photoVideoWaiver ? "Yes" : "No"}
                </p>
                <p>Injury Waiver: {admin.injuryWaiver ? "Yes" : "No"}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminProfile;
