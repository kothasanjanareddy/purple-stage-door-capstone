import { Navigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import PropTypes from "prop-types";

const ProtectedRoute = ({ children }) => {
    const { user } = useUser();

    return user ? children : <Navigate to="/signin" />;
};

// Fixing props validation for children
ProtectedRoute.propTypes = {
    children: PropTypes.node.isRequired,
};

export default ProtectedRoute;
