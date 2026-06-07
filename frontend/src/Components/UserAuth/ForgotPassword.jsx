import { useState } from "react";
import axios from "axios";

const ForgotPassword = () => {
  const VITE_API_URL = import.meta.env.VITE_API_URL;

  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  //for visibility of inputted password 
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setMessage("Passwords do not match");
    }
    try {
      const response = await axios.post(`${VITE_API_URL}/auth/forgot-password`, {
        email,
        dob,
        newPassword,
      });
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container">
      <h5 className="center-align purple-text">Reset Password</h5>
      <form onSubmit={handleSubmit}>
        <label>Email *</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Date of Birth *</label>
        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required />

        <label htmlFor="newPassword">New Password *</label>
        <div className="input-field">
          <input type={showNewPassword ? "text" : "password"} id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
            required />
          <i className="material-icons prefix" style={{ cursor: "pointer", position: "absolute", right: "10px", top: "10px", }}
            onClick={() => setShowNewPassword(!showNewPassword)} >
            {showNewPassword ? "visibility_off" : "visibility"}
          </i>
        </div>

        <label htmlFor="confirmPassword">Confirm Password *</label>
        <div className="input-field">
          <input type={showConfirmPassword ? "text" : "password"} id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            required />
          <i className="material-icons prefix" style={{ cursor: "pointer", position: "absolute", right: "10px", top: "10px", }}
            onClick={() => setShowConfirmPassword(!showConfirmPassword)} >
            {showConfirmPassword ? "visibility_off" : "visibility"}
          </i>
        </div>

        <button type="submit" className="btn waves-effect waves-light purple">
          Reset Password
        </button>
      </form>
      {message && <p className="green-text">{message}</p>}
    </div>
  );
};

export default ForgotPassword;
