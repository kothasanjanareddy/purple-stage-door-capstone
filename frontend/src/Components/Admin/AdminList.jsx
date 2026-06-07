{/*This is AdminList Component that displays just the List of Admins and is being called in Admin Page*/}

import "../../assets/css/User.css";
import { Link } from "react-router-dom";
import defaultImage from "../../assets/images/defaultImage.png";
import PropTypes from "prop-types";

{/*Fetching Data from backend */}
const AdminList = ({ admins = [] }) => {

    const user = JSON.parse(localStorage.getItem("user")); //user logged in

    /*Frontend */
    return(
        <div className="container">
            {/* Check if admins array is empty or undefined */}
            {(!admins || admins.length === 0) ? (
                <p className="center-align">No admins or staff found.</p>
            ) : (

            <ul className="collection">
                {admins.map(admin => (
                    <li key={admin._id} className="collection-item">
                        {/*Card Container for each admin */}
                        <div className="card box-card">

                            {/* Displaying admin image, name, and email and role*/}
                            <div className="card-content user-info">
                                <img src={admin.image || defaultImage} alt="Admin" className="user-img" />
                                <div className="user-details">
                                    <span className="card-title"><b>{admin.name}</b></span>
                                    <p style={{ fontSize: "17px" }}>{admin.email}</p><br></br>
                                    <p className="role" style={{ fontSize: "17px" }}>{admin.userAuthId?.role}</p>
                                </div>
                            </div>
                            {/*Displaying View Profile Button */}
                            {user &&
                                (user.role === "admin") && (
                                    <div className="card-action">
                                        <Link to={`/admin-profile/${admin._id}`} className="btn waves-effect waves-light purple-btn view-button-custom-width">
                                            View
                                        </Link>
                                    </div>
                                )
                            }

                        </div>
                    </li>
                ))}
            </ul>

            )}

        </div>
    );
};

//for search and fetching admins
// Add PropTypes for admins prop
AdminList.propTypes = {
  admins: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      image: PropTypes.string,
      userAuthId: PropTypes.shape({
        role: PropTypes.string,
      }),
    })
  ),
};

export default AdminList;