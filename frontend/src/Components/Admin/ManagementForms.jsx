import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";

const VITE_API_URL = import.meta.env.VITE_API_URL;

const ManagementForm = () => {
  const [forms, setForms] = useState([]);
  const [formData, setFormData] = useState({ title: "", formLink: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch all forms
  const fetchForms = async () => {
    try {
      const res = await axiosInstance.get(`${VITE_API_URL}/form`);
      setForms(res.data || []);
    } catch (err) {
      console.error("Failed to fetch forms:", err);
      setForms([]);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create or Update form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await axiosInstance.put(`${VITE_API_URL}/form/${editId}`, formData);
      } else {
        await axiosInstance.post(`${VITE_API_URL}/form`, formData);
      }
      setFormData({ title: "", formLink: "" });
      setEditId(null);
      fetchForms();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Edit form
  const handleEdit = (form) => {
    setFormData({ title: form.title, formLink: form.formLink });
    setEditId(form._id);
  };

  // Cancel edit and return to main view
  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ title: "", formLink: "" });
  };

  // Delete form
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this form?")) return;
    try {
      await axiosInstance.delete(`${VITE_API_URL}/form/${id}`);
      fetchForms();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "700px", margin: "auto" }}>
      {/* Form Card */}
      <div
        style={{
          backgroundColor: editId ? "#ede7f6" : "#f3e5f5", // light purple tones
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          borderRadius: "12px",
          padding: "2rem",
          marginBottom: "2rem",
          transition: "background-color 0.3s ease",
        }}
      >
        <h5 className="center-align purple-text">
          {editId ? "Edit Form" : "Create Form"}
        </h5>
        <br />

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="browser-default"
              style={{
                width: "100%",
                padding: "0.6rem",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label>Form Link</label>
            <input
              type="url"
              name="formLink"
              value={formData.formLink}
              onChange={handleChange}
              required
              className="browser-default"
              style={{
                width: "100%",
                padding: "0.6rem",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: "#673AB7",
                color: "white",
                padding: "0.6rem 1.5rem",
                border: "none",
                borderRadius: "20px",
                cursor: "pointer",
                flex: "none",
              }}
            >
              {loading ? "Saving..." : editId ? "Update Form" : "Add Form"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                style={{
                  backgroundColor: "#9E9E9E",
                  color: "white",
                  padding: "0.6rem 1.5rem",
                  border: "none",
                  borderRadius: "20px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Forms List */}
      <h5 className="center-align purple-text">All Forms</h5>
      {forms.length === 0 ? (
        <p>No forms found.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {forms.map((f) => (
            <li
              key={f._id}
              style={{
                marginBottom: "1rem",
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "1rem",
                backgroundColor: "#fafafa",
              }}
            >
              <h6 style={{ margin: "0 0 0.5rem 0" }}>{f.title}</h6>
              <a href={f.formLink} target="_blank" rel="noreferrer">
                View Form
              </a>
              <div style={{ marginTop: "0.5rem" }}>
                <button
                  onClick={() => handleEdit(f)}
                  style={{
                    backgroundColor: "#6a1b9a",
                    color: "white",
                    border: "none",
                    padding: "0.4rem 1rem",
                    marginRight: "0.5rem",
                    borderRadius: "20px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(f._id)}
                  style={{
                    backgroundColor: "#6a1b9a",
                    color: "white",
                    border: "none",
                    padding: "0.4rem 1rem",
                    borderRadius: "20px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ManagementForm;
