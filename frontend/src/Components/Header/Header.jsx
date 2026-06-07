// Updated Header.jsx with working multi-level dropdown
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import "../../assets/css/Header.css";
import logo from "../../assets/images/logo.webp"; 
const Header = () => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const [showNestedDropdown, setShowNestedDropdown] = useState(false);
  const [showAdminDropdown, setShowAdminDropdown] = useState(false);

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    console.log("User logged out");
    window.M.toast({ html: "Logged Out successfully!", classes: "green" });
    navigate(`/`);
  };

  useEffect(() => {
    // Initialize regular dropdowns only
    const elems = document.querySelectorAll(".dropdown-trigger:not(.custom-dropdown)");
    window.M.Dropdown.init(elems, {
      hover: false, // Changed to false for better control
      coverTrigger: false,
      alignment: "left",
      closeOnClick: false // Prevent closing when clicking nested items
    });

    // Close dropdowns when clicking outside
    const handleClickOutside = (e) => {
      if (!e.target.closest('.admin-dropdown-container')) {
        setShowAdminDropdown(false);
        setShowNestedDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const isStaff = user?.role === "staff" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  const handleAdminDropdownClick = (e) => {
    e.preventDefault();
    setShowAdminDropdown(!showAdminDropdown);
    setShowNestedDropdown(false);
  };

  const handleNestedDropdownClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowNestedDropdown(!showNestedDropdown);
  };

  return (
    <div className="container header">
      <div className="header-top">
        <img src={logo} alt="Logo" className="logo-circle" />
        <h6 className="heading-text">
          <b>Purple Stage Door Productions</b>
        </h6>

        {user && (
          <Link
            to={
              user.role === "member"
                ? "/member-profile/me"
                : user.role === "volunteer"
                ? "/volunteer-profile/me"
                : user.role === "admin"
                ? "/admin-profile/me"
                : user.role === "staff"
                ? "/admin-profile/me"
                : "/"
            }
            className="nav-link profile-link"
          >
            <i className="material-icons left">account_circle</i>
            My STAR Profile
          </Link>
        )}
      </div>

      <hr />

      <div className="nav-links">
        <Link to={`/`} className="nav-link">
          Home
        </Link>
        <Link to={`/announcements`} className="nav-link">
          Announcements
        </Link>
        <Link to={`/event`} className="nav-link">
          Events
        </Link>
        {/* My Events link for members and volunteers only */}
        {user && (user.role === "member" || user.role === "volunteer") && (
          <Link to="/myevents" className="nav-link">
            My Events
          </Link>
        )}
        {/* Custom Multi-level Staff Actions Dropdown */}
        {isStaff && (
          <div className="admin-dropdown-container">
            <a
              href="#!"
              className="nav-link custom-dropdown"
              onClick={handleAdminDropdownClick}
            >
              Management Actions{" "}
              <i className="material-icons">arrow_drop_down</i>
            </a>

            {showAdminDropdown && (
              <ul className="custom-dropdown-content">
                {isAdmin && (
                  <>
                    <li>
                      <Link
                        to="/event-form"
                        className="dropdown-link"
                        onClick={() => {
                          setShowAdminDropdown(false);
                          setShowNestedDropdown(false);
                        }}
                      >
                        <i className="material-icons left">event</i>
                        Create Event
                      </Link>
                    </li>

                    <li>
                      <Link
                        to="/create-announcement"
                        className="dropdown-link"
                        onClick={() => {
                          setShowAdminDropdown(false);
                          setShowNestedDropdown(false);
                        }}
                      >
                        <i className="material-icons left">announcement</i>
                        Create Announcement
                      </Link>
                    </li>
                  </>
                )}

                {/* Nested Manage Roles */}
                <li className="nested-dropdown-item">
                  <a
                    href="#!"
                    className="dropdown-link nested-trigger"
                    onClick={handleNestedDropdownClick}
                  >
                    <i className="material-icons left">people</i>
                    Manage Roles
                    <i className="material-icons right">
                      {showNestedDropdown ? "arrow_drop_up" : "arrow_right"}
                    </i>
                  </a>

                  {showNestedDropdown && (
                    <ul className="nested-dropdown-content">
                      {isAdmin && (
                        <li>
                          <Link
                            to="/admins"
                            className="dropdown-link nested-link"
                            onClick={() => {
                              setShowAdminDropdown(false);
                              setShowNestedDropdown(false);
                            }}
                          >
                            <i className="material-icons left">
                              admin_panel_settings
                            </i>
                            Manage Admins/Staff
                          </Link>
                        </li>
                      )}
                      <li>
                        <Link
                          to="/members"
                          className="dropdown-link nested-link"
                          onClick={() => {
                            setShowAdminDropdown(false);
                            setShowNestedDropdown(false);
                          }}
                        >
                          <i className="material-icons left">person</i>
                          Manage Members
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/volunteers"
                          className="dropdown-link nested-link"
                          onClick={() => {
                            setShowAdminDropdown(false);
                            setShowNestedDropdown(false);
                          }}
                        >
                          <i className="material-icons left">
                            volunteer_activism
                          </i>
                          Manage Volunteers
                        </Link>
                      </li>
                    </ul>
                  )}
                </li>

                <li>
                  <Link
                    to="/googleForm"
                    className="dropdown-link"
                    onClick={() => {
                      setShowAdminDropdown(false);
                      setShowNestedDropdown(false);
                    }}
                  >
                    <i className="material-icons left">description</i>
                    Manage Google Forms
                  </Link>
                </li>
              </ul>
            )}
          </div>
        )}

        <div className="auth-buttons">
          
          {user ? (
            <button onClick={logout} className="btn purple btn-auth">
              <i className="material-icons left">logout</i>
              Logout
            </button>
          ) : (
            <>
              <Link to="/signup" className="btn purple btn-auth">
                <i className="material-icons left">person_add</i>
                Join Us
              </Link>
              &nbsp;
              <Link to="/signin" className="btn purple btn-auth">
                <i className="material-icons left">login</i>
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;