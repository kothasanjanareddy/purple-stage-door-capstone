//css
import '../assets/css/User.css';
import AdminList from "../Components/Admin/AdminList";

import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance"; // using your axios instance
import { useState, useEffect } from 'react';

const AdminsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [admins, setAdmins] = useState([]);
    const [filteredAdmins, setFilteredAdmins] = useState([]);

    const user = JSON.parse(localStorage.getItem("user")); //user logged in

    useEffect(() => {
        const fetchAdmins = async () => {
            try {
                const response = await axiosInstance.get('/admins');
                setAdmins(response.data);
                setFilteredAdmins(response.data);
            } catch (error) {
                console.error('Error fetching admins/staff:', error.message);
                // Optional: show user feedback here
            }
        };
        fetchAdmins();
    }, []);

    const handleSearch = (event) => {
        const searchAdmin = event.target.value;
        setSearchTerm(searchAdmin);

        if (searchAdmin.trim() === '') {
            setFilteredAdmins(admins);
        } else {
            const filtered = admins.filter(admin =>
                (admin.name && admin.name.toLowerCase().includes(searchAdmin.toLowerCase())) ||
                (admin.email && admin.email.toLowerCase().includes(searchAdmin.toLowerCase()))
            );
            setFilteredAdmins(filtered);
        }
    };

    const handleExport = async () => {
        try {
            const response = await axiosInstance.get('/admins/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'adminsData.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.M.toast({ html: "Admins/Staff Data downloaded Successfully. Check your Downloads Folder!", classes: "green" });
        } catch (error) {
            console.error('Export failed:', error.message);
            window.M.toast({ html: "Error exporting Admins/Staff Data. Please try again later!", classes: "red" });
        }
    };

    return (
        <>
          

            <div className="container">
                <h5 className="center-align purple-text">ADMINS/STAFF</h5>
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
                            <Link to="/admin-form" className="btn waves-effect waves-light purple-btn">
                                Add Admin/Staff
                            </Link>

                            {/*Export Button*/}
                            {user &&
                                (user.role === "admin") && (
                                    <button onClick={handleExport} className="btn waves-effect waves-light purple-btn">
                                        Export Data
                                    </button>
                                )
                            }
                            
                        </div>
                    </div>
                </div>

                <br /><br />

                <AdminList admins={filteredAdmins} />
            </div>
        </>
    );
};

export default AdminsPage;
