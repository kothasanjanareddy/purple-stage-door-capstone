import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { Link } from "react-router-dom";

import defaultImage from "../../assets/images/defaultImage.png";

const T_SHIRT_SIZES = ["SMALL", "MEDIUM", "LARGE"];

const MemberForm = () => {
  const { id } = useParams(); // Get ID from URL
  const navigate = useNavigate();

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    primaryContact: "",
    dob: "", // <-- Date of Birth field
    //age: "", // Auto-calculated age
    tShirtSize: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    image: "", //  Image restored
    anythingElse: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  // Fetch existing data if editing
  useEffect(() => {
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    if (id) {
      axiosInstance
        .get(`${VITE_API_URL}/members/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
          withCredentials: true,
        })
        .then((response) => {
          const memberData = response.data;
          setFormData({
            name: memberData.name || "",
            email: memberData.userAuthId?.email || "", // changed
            phone: memberData.phone || "",
            primaryContact: memberData.primaryContact || "",
            dob: memberData.dob ? memberData.dob.split("T")[0] : "",
            tShirtSize: memberData.tShirtSize
                    ? memberData.tShirtSize.toUpperCase() // convert to uppercase to match select
                    : "",
            emergencyContactName: memberData.emergencyContact?.name || "",
            emergencyContactPhone: memberData.emergencyContact?.phone || "",
            emergencyContactRelationship:
              memberData.emergencyContact?.relationship || "",
            image: memberData.image || "",
            anythingElse: memberData.anythingElse || "",
            password: "", // keeping blank for editing
          });
        })
        .catch((error) => {
          console.error("Error fetching member details:", error);
        });
    }
  }, [id]);

  // Calculate age dynamically based on DOB
  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  // Handle form field updates
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "dob") {
      const age = calculateAge(value); // Calculate age dynamically
      setFormData({ ...formData, dob: value, age: age });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Handle image URL updates
  const handleImageChange = (e) => {
    setFormData({ ...formData, image: e.target.value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const VITE_API_URL = import.meta.env.VITE_API_URL;

    // Prepare correct emergencyContact object
    const payload = {
      ...formData,
      emergencyContact: {
        name: formData.emergencyContactName,
        phone: formData.emergencyContactPhone,
        relationship: formData.emergencyContactRelationship,
      },
    };

    // Only include password if creating a new member
    if (!id) {
      payload.password = formData.password;
    } else {
      delete payload.password;
    }

    try {
      if (id) {
        // Update existing member
        await axiosInstance.put(`${VITE_API_URL}/members/${id}`, payload);
        window.M.toast({
          html: "Member details updated successfully!",
          classes: "green",
        });
        navigate(`/member-profile/${id}`);
      } else {
        // Create new member
        await axiosInstance.post(`${VITE_API_URL}/members`, payload);
        window.M.toast({
          html: "Member details added successfully!",
          classes: "green",
        });
        navigate(`/members`);
      }
    } catch (error) {
      console.error("Error submitting member form:", error);
      let errorMessage = "Error updating member details.";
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
    navigate("/members");
  };

  // UI Component
  return (
    <>
      <br />

      <div className="container">
        <h5 className="center-align purple-text">
          {id ? "Edit Member" : "Add Member"}
        </h5>
        <br />

        <div className="row profile-top">
          {/* Profile Image */}
          <img
            src={formData.image || defaultImage}
            alt="Member"
            className="user-img" 
          />

          {/* Buttons on the Right */}
          <div className="col s6">
            <div className="button-wrapper">
              <Link
                to="/members"
                className="btn waves-effect waves-light purple-btn"
              >
                Back 
              </Link>
            </div>
          </div>
        </div>
        <br />

        {/* Image URL Input */}
        <div className="input-field">
          <label htmlFor="image">Image URL</label>
          <br />
          <input
            type="text"
            name="image"
            id="image"
            value={formData.image}
            onChange={handleImageChange}
            placeholder="Enter image URL"
          />
        </div>

        {/* Form */}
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
            placeholder="123-456-7890"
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
                    <input type="number" name="age" id="age" value={formData.age} readOnly /> */}

          <label htmlFor="tShirtSize">T-Shirt Size *</label>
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

          {/* Emergency Contact Name */}
          <label htmlFor="emergencyContactName">Emergency Contact Name *</label>
          <input
            type="text"
            name="emergencyContactName"
            id="emergencyContactName"
            value={formData.emergencyContactName}
            onChange={handleChange}
            required
          />

          {/* Emergency Contact Phone */}
          <label htmlFor="emergencyContactPhone">
            Emergency Contact Phone *
          </label>
          <input
            type="text"
            name="emergencyContactPhone"
            id="emergencyContactPhone"
            value={formData.emergencyContactPhone}
            onChange={handleChange}
            required
          />

          {/* Emergency Contact Relationship */}
          <label htmlFor="emergencyContactRelationship">
            Emergency Contact Relationship *
          </label>
          <input
            type="text"
            name="emergencyContactRelationship"
            id="emergencyContactRelationship"
            value={formData.emergencyContactRelationship}
            onChange={handleChange}
            required
          />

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

          <br />
          <div className="button-group">
            {/* Submit Button */}
            <button
              type="submit"
              className="btn waves-effect waves-light btn-form"
            >
              {id ? "Update Member" : "Add Member"}
            </button>

            {/* Cancel Button */}
            <button
              type="button"
              className="btn waves-effect waves-light grey btn-form"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </form>
        <br />
      </div>
    </>
  );
};

export default MemberForm;
