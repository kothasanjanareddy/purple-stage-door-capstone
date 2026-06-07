{/* Component for Adding or Editing a Volunteer */}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";  
import { Link } from "react-router-dom";
import defaultImage from "../../assets/images/defaultImage.png";
import DisplayFormLink from "../Admin/DisplayFormLink";

const T_SHIRT_SIZES = ["SMALL", "MEDIUM", "LARGE"];

const VolunteerForm = () => {
    const { id } = useParams(); // Get ID from URL
    const navigate = useNavigate();
    const [isAgreed, setIsAgreed] = useState(false);

    

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        primaryContact: "",
        dob: "", 
        //age: "", //  Auto-calculated age
        tShirtSize: "",
        anythingElse: "",
        image: "",
    });

    const [showPassword, setShowPassword] = useState(false);

    // Fetch data if editing an existing volunteer
    useEffect(() => {
        const VITE_API_URL = import.meta.env.VITE_API_URL;

        if (id) {
            axiosInstance
              .get(`${VITE_API_URL}/volunteers/${id}`, {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem(
                    "accessToken"
                  )}`,
                },
                withCredentials: true, // only if backend uses cookies
              })
              .then((response) => {
                const volunteerData = response.data;

                // Format the date to "YYYY-MM-DD" if DOB exists
                /*if (volunteerData.dob) {
                  volunteerData.dob = new Date(volunteerData.dob)
                    .toISOString()
                    .split("T")[0];
                }*/


                //setFormData(volunteerData);

                setFormData({
                  name: volunteerData.name || "",
                  email: volunteerData.email || "", // changed
                  phone: volunteerData.phone || "",
                  primaryContact: volunteerData.primaryContact || "",
                  dob: volunteerData.dob ? volunteerData.dob.split("T")[0] : "",
                  tShirtSize: volunteerData.tShirtSize
                    ? volunteerData.tShirtSize.toUpperCase() // convert to uppercase to match select
                    : "",
                  // eslint-disable-next-line no-dupe-keys
                  primaryContact: volunteerData.primaryContact || "",
                  image: volunteerData.image || "",
                  anythingElse: volunteerData.anythingElse || "",
                  password: "", // keeping blank for editing
                });
              })
              .catch((error) => {
                console.error("Error fetching volunteer details:", error);
              });
        }
    }, [id]);

    // Calculate age based on DOB  -jasjeet's code
    /*const calculateAge = (dob) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };*/

    // Handle form data updates
    /* Jasjeet's code
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "dob") {
            //const age = calculateAge(value); // Auto-calculate age when DOB changes
            setFormData({ ...formData, dob: value, age: age });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };*/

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
    
    // Submit
    const handleSubmit = async (e) => {
      e.preventDefault();
      const VITE_API_URL = import.meta.env.VITE_API_URL;

      // Prepare correct emergencyContact object
      const payload = {
        ...formData,
      };

      // Only include password if creating a new volunteer
      if (!id) {
        payload.password = formData.password;
      } else {
        delete payload.password;
      }

      try {
        if (id) {
          // Update volunteer details
          await axiosInstance.put(`${VITE_API_URL}/volunteers/${id}`, formData);
          window.M.toast({
            html: "Volunteer details updated successfully!",
            classes: "green",
          });
          navigate(`/volunteer-profile/${id}`);
        } else {
          // Add new volunteer
          await axiosInstance.post(`${VITE_API_URL}/volunteers`, formData);
          window.M.toast({
            html: "Volunteer details added successfully!",
            classes: "green",
          });
          navigate(`/volunteers`);
        }
      } catch (error) {
        console.error("Error submitting volunteer form:", error);

        let errorMessage = "Error updating volunteer details.";
        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          errorMessage = error.response.data.message;
        }
        window.M.toast({ html: errorMessage, classes: "red" });
      }
    };


    // Handle cancel button click
    const handleCancel = () => {
        navigate("/volunteers"); // Return to volunteer list
    };

    // UI
    return (
      <>
        <br />

        <div className="container">
          <h5 className="center-align purple-text">
            {id ? "Edit Volunteer" : "Add Volunteer"}
          </h5>
          <br />

          <div className="row profile-top">
            <div>
              {/*Profile Image */}
              <img
                src={formData.image || defaultImage}
                alt="Volunteer"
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
                  to="/volunteers"
                  className="btn waves-effect waves-light purple-btn"
                >
                  Back
                </Link>
              </div>
            </div>
          </div>
          <br />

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

            <label htmlFor="dob">Date of Birth *</label>
            <input
              type="date"
              name="dob"
              id="dob"
              value={formData.dob}
              onChange={handleChange}
              required
            />

            {/*
                <label htmlFor="age">Age</label>
                <input type="number" name="age" id="age" value={formData.age} readOnly />*/}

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
                <div
                  className="input-field password-field"
                  style={{ position: "relative" }}
                >
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    id="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    required
                    style={{ paddingRight: "40px" }} // space for the icon
                  />
                  <i
                    className="material-icons"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                      color: "#6a1b9a",
                    }}
                  >
                    {showPassword ? "visibility_off" : "visibility"}
                  </i>
                </div>

                {/* Volunteer Questionnaire Form Sign Up */}
                <DisplayFormLink title="Volunteer Sign Up Questionnaire" />
                <p style={{
                    textAlign: "center",
                  }}>If the Volunteer Sign Up Questionnaire form is not appearing, create your account and fill it under your STAR profile by signing in</p>

                <div
                  className="section"
                  style={{
                    marginTop: "50px",
                    textAlign: "center",
                    borderTop: "1px solid #ccc",
                    paddingTop: "30px",
                  }}
                >
                  <label style={{ fontSize: "16px" }}>
                    <input
                      type="checkbox"
                      className="filled-in"
                      checked={isAgreed}
                      onChange={(e) => setIsAgreed(e.target.checked)}
                      required
                    />
                    <span>Please fill out the questionnaire form.</span>
                  </label>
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
                onClick={(e) => {
                  e.preventDefault();
                  if (!isAgreed && !id) {
                    window.M.toast({
                      html: "Please fill the volunteer sign questionnaire form.",
                      classes: "red darken-1",
                      displayLength: 4000,
                    });
                    return;
                  }
                  handleSubmit(e); // call your existing submit logic
                }}
              >
                {id ? "Update Volunteer" : "Add Volunteer"}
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

export default VolunteerForm;
