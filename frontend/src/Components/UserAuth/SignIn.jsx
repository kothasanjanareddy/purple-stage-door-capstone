import { useState } from "react";
import axios from "axios";
//import Header from "../Header/Header";
import { useUser } from "../../context/UserContext.jsx";
import { useNavigate } from "react-router-dom";

const SignIn = () => {
    const { setUser } = useUser();
    const VITE_API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

   const handleSignIn = async (e) => {
  e.preventDefault();
  try {
    const response = await axios.post(`${VITE_API_URL}/auth/signin`, { email, password });
    const { user, token, refreshToken } = response.data;

    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("accessToken", token);       // Save access token
    localStorage.setItem("refreshToken", refreshToken); // Save refresh token (if backend provides it)

    setUser(user);
    console.log("Login successful:", user);
    navigate("/");
    window.M.toast({ html: "Logged In successfully!", classes: "green" });
  } catch (error) {
    console.error("Sign-In failed:", error.message);
    setErrorMessage("Invalid credentials. Please try again.");
  }
};


    return (
      <>
        <div className="container">
          <h5 className="center-align purple-text">Sign In</h5>
          <br />
          <form onSubmit={handleSignIn}>
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              className="validate"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="johndoe@email.com"
              required
            />

            <label htmlFor="password">Password *</label>
            <div className="input-field">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                className="validate"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
              />
              <i
                className="material-icons prefix"
                style={{
                  cursor: "pointer",
                  position: "absolute",
                  right: "10px",
                  top: "10px",
                }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "visibility_off" : "visibility"}
              </i>
            </div>

            {errorMessage && <p className="red-text">{errorMessage}</p>}

            <p className="purple-text" style={{ cursor: "pointer" }} onClick={() => navigate("/forgot-password")}>
              Forgot Password?
            </p>
            <br />
            <br />

            <div className="button-group">
              <button
                type="submit"
                className="btn waves-effect waves-light purple btn-auth"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>
      </>
    );
};

export default SignIn;
