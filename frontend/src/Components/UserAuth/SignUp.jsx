// src/pages/SignUpChoice.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/User.css";

const SignUpChoice = () => {
  const navigate = useNavigate();
  const [isAgreed, setIsAgreed] = useState(false);

  const handleNavigate = (path) => {
    if (!isAgreed) {
      window.M.toast({
      html: "Please read and agree to the consents before continuing.",
      classes: "red darken-1", // makes it red for warning
      displayLength: 4000 //  4 seconds
    });
  return;
}
    navigate(path);
  };

  return (
    <div className="container center-align" style={{ marginTop: "100px" }}>
      <h5 className="purple-text"><b>Choose Your Registration Type</b></h5>
      <p>Please select what you would like to register as:</p>
      <br />

      <div className="row">
        <div className="col s12 m6">
          <button
            className="btn-large waves-effect waves-light purple-btn"
            style={{ width: "100%", fontSize: "18px" }}
            onClick={() => handleNavigate("/member-form")}
          >
            Register as Member
          </button>
        </div>

        <div className="col s12 m6">
          <button
            className="btn-large waves-effect waves-light purple-btn"
            style={{ width: "100%", fontSize: "18px" }}
            onClick={() => handleNavigate("/volunteer-form")}
          >
            Register as Volunteer
          </button>
        </div>
      </div>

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
          <span>
            Please read and agree to{" "}
            <button
              onClick={() => navigate("/consents")}
              className="btn-flat purple-text text-darken-2"
              style={{
                textDecoration: "underline",
                fontWeight: "bold",
                background: "none",
                padding: 0,
                margin: 0,
                cursor: "pointer"
              }}
            >
              Consents by Purple Stage Door Productions
            </button>
            .
          </span>
        </label>
      </div>
    </div>
  );
};

export default SignUpChoice;
