import { Link } from "react-router-dom";
import "../../assets/css/Footer.css";
import logo from "../../assets/images/logo.webp"; 

const Footer = () => {
  return (
    <footer className="footer purple white-text">
      <div className="container footer-content">
        {/* Left side - company info */}
        <div className="footer-left">
          <img src={logo} alt="Logo" className="logo-circle" />
          <div className="footer-text">
            <h6 className="company-name">Purple Stage Door Productions</h6>
            <p className="company-desc">
              Bringing community, creativity, and theatre together.
            </p>
          </div>
        </div>

        {/* Right side - navigation links */}
        <div className="footer-right">
          <Link to="/" className="footer-link">
            Home
          </Link>
          <Link to="/announcements" className="footer-link">
            Announcements
          </Link>
          <Link to="/event" className="footer-link">
            Events
          </Link>
          <Link to="/signin" className="footer-link">
            Sign In
          </Link>
          <a
            href="https://purplestagedoor.ca/"
            className="footer-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            PurpleStage Website
          </a>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="footer-bottom">
        <p className="center-align">
          © {new Date().getFullYear()} Purple Stage Door Productions. All rights
          reserved.
        </p>
        <p className="center-align">Created by Team Ascending</p>
      </div>
    </footer>
  );
};

export default Footer;
