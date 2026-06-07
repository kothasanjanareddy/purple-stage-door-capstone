import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import axiosInstance from "../../api/axiosInstance";

//This file helps to display then different forms stored in the system 

const VITE_API_URL = import.meta.env.VITE_API_URL;

const DisplayFormLink = ({ title }) => {
  const [formLink, setFormLink] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await axiosInstance.get(`${VITE_API_URL}/form`);
        if (res.data && Array.isArray(res.data)) {
          const form = res.data.find((f) => f.title === title);
          if (form) setFormLink(form.formLink);
        }
      } catch (err) {
        console.error("Error fetching form link:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [title]);

  if (loading) return <p style={{ textAlign: "center" }}>Loading...</p>;

  return (
    <div style={{ textAlign: "center", marginTop: "2rem" }}>
      <h6 className="purple-text">{title}</h6>
      {formLink ? (
        <a
          href={formLink}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-block",
            backgroundColor: "#673AB7",
            color: "white",
            padding: "0.7rem 1.5rem",
            borderRadius: "25px",
            textDecoration: "none",
            fontWeight: "500",
            marginTop: "1rem",
          }}
        >
          Open Form
        </a>
      ) : (
        <p>No form found with the title.</p>
      )}
      <br></br>
    </div>
  );
};

DisplayFormLink.propTypes = {
  title: PropTypes.string.isRequired,
};

export default DisplayFormLink;
