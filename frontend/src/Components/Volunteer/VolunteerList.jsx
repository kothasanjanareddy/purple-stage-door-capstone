{/*This is VolunteerList Component that displays just the List of Volunteers and is being called in Volunteer Page*/}

import "../../assets/css/User.css";
import { Link } from "react-router-dom";
import defaultImage from "../../assets/images/defaultImage.png";
import PropTypes from "prop-types";

{/*Fetching Data from backend */}
const VolunteerList = ({ volunteers = [] }) => {

    /*Frontend */
    return(
        <div className="container">
            {/* Check if volunteers array is empty or undefined */}
            {(!volunteers || volunteers.length === 0) ? (
                <p className="center-align">No volunteers found.</p>
            ) : (

            <ul className="collection">
                {volunteers.map(volunteer => (
                    <li key={volunteer._id} className="collection-item">
                        {/*Card Container for each volunteer */}
                        <div className="card box-card">

                            {/* Displaying volunteer image, name, and email */}
                            <div className="card-content user-info">
                                <img src={volunteer.image || defaultImage} alt="Volunteer" className="user-img" />
                                <div className="user-details">
                                    <span className="card-title"><b>{volunteer.name}</b></span>
                                    <p style={{ fontSize: "17px" }}>{volunteer.email}</p>
                                </div>
                            </div>
                            {/*Displaying View Profile Button */}
                            <div className="card-action">
                                <Link to={`/volunteer-profile/${volunteer._id}`} className="btn waves-effect waves-light purple-btn view-button-custom-width">
                                    View
                                </Link>
                            </div>

                        </div>
                    </li>
                ))}
            </ul>

            )}

        </div>
    );
};

//for search and fetching volunteers
// Add PropTypes for volunteers prop
VolunteerList.propTypes = {
    volunteers: PropTypes.arrayOf(
        PropTypes.shape({
            _id: PropTypes.string.isRequired,
            name: PropTypes.string.isRequired,
            email: PropTypes.string.isRequired,
            image: PropTypes.string,
        })
    ),
};

export default VolunteerList;