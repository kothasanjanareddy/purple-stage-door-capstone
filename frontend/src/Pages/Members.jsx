import '../assets/css/User.css';
import MemberList from "../Components/Member/MemberList";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useState, useEffect } from 'react';

const MembersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axiosInstance.get('/members');
        setMembers(response.data);
        setFilteredMembers(response.data); // initialize filtered list
      } catch (error) {
        console.error('Error fetching members:', error.message);
      }
    };
    fetchMembers();
  }, []);

  // Search handler (like admins)
  const handleSearch = (event) => {
    const searchValue = event.target.value;
    setSearchTerm(searchValue);

    if (searchValue.trim() === '') {
      setFilteredMembers(members);
    } else {
      const filtered = members.filter(member =>
        (member.name && member.name.toLowerCase().includes(searchValue.toLowerCase())) ||
        (member.email && member.email.toLowerCase().includes(searchValue.toLowerCase()))
      );
      setFilteredMembers(filtered);
    }
  };

  // Export data handler (like admins)
  const handleExport = async () => {
    try {
      const response = await axiosInstance.get('/members/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'membersData.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.M.toast({ html: "Members Data downloaded Successfully. Check your Downloads Folder!", classes: "green" });
    } catch (error) {
      console.error('Export failed:', error.message);
      window.M.toast({ html: "Error exporting Members Data. Please try again later!", classes: "red" });
    }
  };

  return (
    <>
     

      <div className="container">
        <h5 className="center-align purple-text">MEMBERS</h5>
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
              <Link to="/member-form" className="btn waves-effect waves-light purple-btn">
                Add Member
              </Link>

              <button onClick={handleExport} className="btn waves-effect waves-light purple-btn">
                Export Data
              </button>
            </div>
          </div>
        </div>

        <br /><br />

        {/* Pass filteredMembers to MemberList */}
        <MemberList members={filteredMembers} />
      </div>
    </>
  );
};

export default MembersPage;
