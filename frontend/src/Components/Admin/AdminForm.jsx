{/*Component for Adding or Editing an Admin */}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";  
import { Link } from "react-router-dom";
import defaultImage from "../../assets/images/defaultImage.png";

const T_SHIRT_SIZES = ["SMALL", "MEDIUM", "LARGE"];
const ROLE = ["admin", "staff"];

const AdminForm = () => {
    const { id } = useParams(); // Get ID from URL
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        role: "",
        primaryContact: "",
        dob: "",
        //age: "",
        tShirtSize: "",
        anythingElse: "",
        image: "",
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const VITE_API_URL = import.meta.env.VITE_API_URL;

        // If ID exists, fetch admin data for editing
        if (id) {
            axiosInstance.get(`${VITE_API_URL}/admins/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            },
            withCredentials: true, // only if backend uses cookies
          })
                .then((response) => {
                    const adminData = response.data;

                    // Format the date to "YYYY-MM-DD" if DOB exists
                    if (adminData.dob) {
                        adminData.dob = new Date(adminData.dob).toISOString().split("T")[0];
                    }

                    setFormData({
                      name: adminData.name || "",
                      email: adminData.userAuthId?.email || "", // changed
                      phone: adminData.phone || "",
                      primaryContact: adminData.primaryContact || "",
                      dob: adminData.dob
                        ? adminData.dob.split("T")[0]
                        : "",
                      tShirtSize: adminData.tShirtSize || "",
                      // eslint-disable-next-line no-dupe-keys
                      primaryContact: adminData.primaryContact || "",
                      image: adminData.image || "",
                      anythingElse: adminData.anythingElse || "",
                      password: "", // keeping blank for editing
                      role: adminData.userAuth?.role || ""
                    });
                    //setFormData(adminData);   //per-filling form with existing data
                })
                .catch((error) => {
                    console.error("Error fetching admin details:", error);
                });
        }
    }, [id]);

    //form data update
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    

    //handle image upload and converting to Base64 to store as string in database - using materilaize filefield and filepath wrapper to upload images
    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if(!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData({...formData, image: reader.result});
        };
        reader.readAsDataURL(file);
    }
    
    //submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        const VITE_API_URL = import.meta.env.VITE_API_URL;
    
        const payload = {
          ...formData,
        };

        // Only include password if creating a new admin
        if (!id) {
          payload.password = formData.password;
        } else {
          delete payload.password;
        }

        try {
          if (id) {
            // Send PUT request if editing
            await axiosInstance.put(`${VITE_API_URL}/admins/${id}`, formData);
    
            // Show success message with Materialize Snackbar
            window.M.toast({ html: "Admin/Staff details updated successfully!", classes: "green" });
    
            navigate(`/admin-profile/${id}`); // Redirect to profile after success
    
          } else {
            // Send POST request if adding new
            await axiosInstance.post(`${VITE_API_URL}/admins`, formData);
    
            // Show success message with Materialize Snackbar
            window.M.toast({ html: "Admin/Staff details added successfully!", classes: "green" });
    
            navigate(`/admins`); // Redirect to profile after success
          }
    
        } catch (error) {
            console.error("Error submitting admin/staff form:", error);

            // Extract the error message from the backend response
            let errorMessage = "Error updating admin/staff details.";
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
        
            // Show error message in a Materialize toast
            window.M.toast({ html: errorMessage, classes: "red" });
        }
    };

    // Handle cancel button click
    const handleCancel = () => {
        navigate("/admins"); // Navigate to the admins list when cancelling
    };

    //frontend
    return (
      <>
        <br></br>

        <div className="container">
          <h5 className="center-align purple-text">
            {id ? "Edit Admin / Staff" : "Add Admin / Staff"}
          </h5>
          <br></br>

          <div className="row profile-top">
            <div>
              {/*Profile Image */}
              <img
                src={formData.image || defaultImage}
                alt="Admin"
                className="user-img"
              />
              <br></br>
              {/* Image URL Input */}
              <div className="input-field">
                <div className="file-field input-field">
                  <div className="btn grey">
                    <span>+ Upload Image</span>
                    <input
                      type="file"
                      name="imageUpload"
                      id="imageUpload"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </div>
                  <div className="file-path-wrapper">
                    <input
                      className="file-path validate"
                      type="text"
                      placeholder="File Name"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons on the Right (Stacked & Right-Aligned) */}
            <div className="col s6">
              <div className="button-wrapper">
                <Link
                  to="/admins"
                  className="btn waves-effect waves-light purple-btn"
                >
                  Back
                </Link>
              </div>
            </div>
          </div>
          <br></br>
          <br></br>
          <br></br>
          <br></br>

          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
            />

            <label htmlFor="email">Email *</label>
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john.doe@email.com"
              required
              readOnly={!!formData._id} 
            />

            <label htmlFor="phone">Phone *</label>
            <input
              type="text"
              name="phone"
              id="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="432-123-6789"
              required
            />

            <label htmlFor="primaryContact">Primary Contact *</label>
            <input
              type="text"
              name="primaryContact"
              id="primaryContact"
              value={formData.primaryContact}
              onChange={handleChange}
              placeholder="Primary Contact Number"
              required
            />

            <label htmlFor="role">ROLE *</label>
            {/* Role Dropdown */}
            <div className="input-field">
              <select
                name="role"
                id="role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="browser-default"
                required
              >
                <option value="" disabled>
                  Select ROLE
                </option>
                {ROLE.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <label htmlFor="dob">Date of Birth *</label>
            <input
              type="date"
              name="dob"
              id="dob"
              value={formData.dob}
              onChange={handleChange}
              required
            />

            <label htmlFor="tShirtSize">T-Shirt Size *</label>
            {/* T-Shirt Size Dropdown */}
            <div className="input-field">
              <select
                name="tShirtSize"
                id="tShirtSize"
                value={formData.tShirtSize}
                onChange={(e) =>
                  setFormData({ ...formData, tShirtSize: e.target.value })
                }
                className="browser-default"
                required
              >
                <option value="" disabled>
                  Select T-Shirt Size
                </option>
                {T_SHIRT_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <label htmlFor="anythingElse">
              Anything Additional Information:{" "}
            </label>
            <textarea
              name="anythingElse"
              id="anythingElse"
              value={formData.anythingElse}
              onChange={handleChange}
              placeholder="Anything else? Skills, Strengths etc. "
            ></textarea>

            {!id && (
            <>
              <label htmlFor="password">Password *</label>
              <div className="input-field password-field" style={{ position: "relative" }}>
                <input type={showPassword ? "text" : "password"} name="password" id="password" value={formData.password} onChange={handleChange}
                  placeholder="Enter password" required style={{ paddingRight: "40px" }} // space for the icon 
                />
                <i className="material-icons" onClick={() => setShowPassword((prev) => !prev)}
                  style={{ position: "absolute", right: "10px", top: "50%",
                    transform: "translateY(-50%)", cursor: "pointer", color: "#6a1b9a",
                  }}
                >
                  {showPassword ? "visibility_off" : "visibility"}
                </i>
              </div>
            </>
          )}

            <br></br>
            <br></br>

            <div className="button-group">
              {/* Submit button */}
              <button
                type="submit"
                className="btn waves-effect waves-light btn-form"
              >
                {id ? "Update Admin/Staff" : "Add Admin/Staff"}
              </button>

              {/* Cancel button */}
              <button
                type="button"
                className="btn waves-effect waves-light grey btn-form"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
          <br></br>
          <br></br>
          <br></br>
        </div>
      </>
    );
};

export default AdminForm;