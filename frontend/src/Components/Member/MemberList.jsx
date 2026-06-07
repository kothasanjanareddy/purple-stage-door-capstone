// MemberList.js
import "../../assets/css/User.css";
import { Link } from "react-router-dom";
import defaultImage from "../../assets/images/defaultImage.png";
import PropTypes from "prop-types";

const MemberList = ({ members = [] }) => {
    return (
        <div className="container">
            {(!members || members.length === 0) ? (
                <p className="center-align">No members found.</p>
            ) : (
                <ul className="collection">
                    {members.map(member => (
                        <li key={member._id} className="collection-item">
                            <div className="card box-card">
                                <div className="card-content user-info">
                                    <img src={member.image || defaultImage} alt="Member" className="user-img" />
                                    <div className="user-details">
                                        <span className="card-title"><b>{member.name}</b></span>
                                        <p style={{ fontSize: "17px" }}>{member.email}</p>
                                    </div>
                                </div>
                                <div className="card-action">
                                    <Link to={`/member-profile/${member._id}`} className="btn waves-effect waves-light purple-btn view-button-custom-width">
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

MemberList.propTypes = {
    members: PropTypes.arrayOf(
        PropTypes.shape({
            _id: PropTypes.string.isRequired,
            name: PropTypes.string.isRequired,
            email: PropTypes.string.isRequired,
            image: PropTypes.string,
        })
    ),
};

export default MemberList;
