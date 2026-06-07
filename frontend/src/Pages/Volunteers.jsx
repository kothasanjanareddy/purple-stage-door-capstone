import '../assets/css/User.css';
import VolunteerList from "../Components/Volunteer/VolunteerList";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";  
import { useState, useEffect } from 'react';

const VolunteersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [volunteers, setVolunteers] = useState([]);
  const [filteredVolunteers, setFilteredVolunteers] = useState([]);

  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const response = await axiosInstance.get('/volunteers');
        setVolunteers(response.data);
        setFilteredVolunteers(response.data); // Initialize with all volunteers
      } catch (error) {
        console.error('Error fetching volunteers:', error.message);
      }
    };
    fetchVolunteers();
  }, []);

  const handleSearch = (event) => {
    const searchVolunteer = event.target.value;
    setSearchTerm(searchVolunteer);

    if (searchVolunteer.trim() === '') {
      setFilteredVolunteers(volunteers);
    } else {
      const filtered = volunteers.filter(volunteer =>
        (volunteer.name && volunteer.name.toLowerCase().includes(searchVolunteer.toLowerCase())) ||
        (volunteer.email && volunteer.email.toLowerCase().includes(searchVolunteer.toLowerCase()))
      );
      setFilteredVolunteers(filtered);
    }
  };

  const handleExport = async () => {
    try {
      const response = await axiosInstance.get('/volunteers/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'volunteersData.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.M.toast({ html: "Volunteers Data downloaded Successfully. Check your Downloads Folder!", classes: "green" });
    } catch (error) {
      console.error('Export failed:', error.message);
      window.M.toast({ html: "Error exporting Volunteers Data. Please try again later!", classes: "red" });
    }
  };

  return (
    <>

      <div className="container">
        <h5 className="center-align purple-text">VOLUNTEERS</h5>
        <br />

        <div className="row">
          <div className="col s6">
            <div className="input-wrapper">
              <i className="material-icons prefix search-icon">search</i>&nbsp;
              <input
                type="text"
                placeholder="Search"
                className="browser-default search-box"
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
          </div>

          <div className="col s6">
            <div className="button-wrapper">
              <Link to="/volunteer-form" className="btn waves-effect waves-light purple-btn">
                Add Volunteer
              </Link>

              <button onClick={handleExport} className="btn waves-effect waves-light purple-btn">
                Export Data
              </button>
            </div>
          </div>
        </div>

        <br /><br />

        <VolunteerList volunteers={filteredVolunteers} />
      </div>
    </>
  );
};

export default VolunteersPage;
