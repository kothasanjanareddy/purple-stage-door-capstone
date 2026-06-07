import { createContext, useContext, useState, useEffect } from "react";
import PropTypes from "prop-types";

// eslint-disable-next-line react-refresh/only-export-components
export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user")) || null
    );

    // ===== NEW: Track loading state for initial auth check =====
    const [isLoading, setIsLoading] = useState(true);

    // ===== NEW: Sync user state with localStorage on mount =====
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error("Error parsing stored user:", error);
                localStorage.removeItem("user");
            }
        }
        setIsLoading(false);
    }, []);

    // ===== ENHANCED: Login function to store user data =====
    const login = (userData) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
    };

    // Logout function
    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
    };

    // ===== NEW: Helper functions for user role checking =====
    const isAdmin = () => {
        return user?.role === "admin" || user?.role === "super-admin";
    };

    const isMember = () => {
        return user?.role === "member";
    };

    const isVolunteer = () => {
        return user?.role === "volunteer";
    };

    const canRegisterForEvents = () => {
        return isMember() || isVolunteer();
    };

    // ===== NEW: Get user ID (handles different possible structures) =====
    const getUserId = () => {
        return user?._id || user?.id || user?.userId || null;
    };

    // ===== NEW: Get user type for API calls (lowercase) =====
    const getUserType = () => {
        if (isMember()) return "member";
        if (isVolunteer()) return "volunteer";
        return null;
    };

    // ===== NEW: Get full user info =====
    const getUserInfo = () => {
        return {
            id: getUserId(),
            name: user?.name || "User",
            email: user?.email || "",
            role: user?.role || "",
            type: getUserType(),
        };
    };

    return (
        <UserContext.Provider 
            value={{ 
                user, 
                setUser,
                login,      // NEW
                logout,
                isLoading,  // NEW
                // Helper functions
                isAdmin,
                isMember,
                isVolunteer,
                canRegisterForEvents,
                getUserId,
                getUserType,
                getUserInfo,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

UserProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

// Custom hook to use the UserContext
// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
};