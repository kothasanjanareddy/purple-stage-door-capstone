//Handles all the routes

import { Routes, Route } from "react-router-dom";

import HomePage from "./Pages/Home";
import Consents from "./Pages/consents";

import SignIn from "./Components/UserAuth/SignIn";
import SignUp from "./Components/UserAuth/SignUp";
import ForgotPassword from "./Components/UserAuth/ForgotPassword";
import ProtectedRoute from "./Components/UserAuth/userAuthRoutes";

//imports of Volunteer Routes
import VolunteersPage from "./Pages/Volunteers";
import VolunteerProfile from "./Components/Volunteer/VolunteerProfile";
import VolunteerForm from "./Components/Volunteer/VolunteerForm";

import AdminsPage from "./Pages/Admins";
import AdminProfile from "./Components/Admin/AdminProfile";
import AdminForm from "./Components/Admin/AdminForm";
import EventAttendees from "./Pages/EventAttendees";
import ManagementForm from "./Components/Admin/ManagementForms";

// Imports for Member Routes 
import MembersPage from "./Pages/Members";
import MemberProfile from "./Components/Member/MemberProfile";
import MemberForm from "./Components/Member/MemberForm";

import EventAttendance from "./Components/Events/EventAttendance"

//Import for Events
import CreateEvent from "./Pages/CreateEvent";
import Events from "./Pages/Events";
import UpdateEvent from "./Pages/UpdateEvent";
import MyEvents from "./Pages/MyEvents";
import AdminEventDetails from "./Pages/AdminEventDetails";
//Import for Announcements
import CreateAnnouncement from "./Pages/CreateAnnouncement";
import Announcements from "./Pages/Announcements";
import UpdateAnnouncement from "./Pages/UpdateAnnouncement";
import ManageAttendance from "./Components/Events/ManageAttendance";
import ManageInvoices from "./Components/Events/ManageInvoices";
import MemberInvoice from "./Components/Events/MemberInvoice";


const AppRoutes = () => {
    return (
        <Routes>
            {/*Home Page*/}
            <Route path="/" element={<HomePage />} />
            <Route path="/consents" element={<Consents />} />

            {/*Sign In and Sign Up */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/*Volunteer Routes */}
            <Route path="/volunteers" element={<ProtectedRoute> <VolunteersPage /> </ProtectedRoute>} />               {/*Volunteers List */}
            <Route path="/volunteer-profile/:id" element={<VolunteerProfile />} />  {/*Individual Volunteer Profile */}
            <Route path="/volunteer-form" element={<VolunteerForm />} />            {/*Add Volunteer */}
            <Route path="/volunteer-form/:id" element={<VolunteerForm />} />        {/*Edit Volunteer */}
            <Route path="/volunteer-profile/me" element={<VolunteerProfile />} />

            {/*Admin Routes */}
            <Route path="/admins" element={<ProtectedRoute><AdminsPage /> </ProtectedRoute>} />                       {/*Admins List */}
            <Route path="/admin-profile/:id" element={<AdminProfile />} />          {/*Individual Admin Profile */}
            <Route path="/admin-form" element={<AdminForm />} />                    {/*Add Admin */}
            <Route path="/admin-form/:id" element={<AdminForm />} />                {/*Edit Admin */}
            <Route path="/admin-profile/me" element={<AdminProfile />} />
            <Route path="/googleForm" element={<ManagementForm />} /> 
            <Route path ="/admin/event-details/:eventId" element= {<AdminEventDetails /> }/>
            <Route path= "/admin/event-attendees/:eventId" element= {<EventAttendees /> }/>

            {/* Member Routes */}
            <Route path="/members" element={<ProtectedRoute> <MembersPage /> </ProtectedRoute>} />                     {/* Members List */}
            <Route path="/member-profile/:id" element={<MemberProfile />} />        {/* Individual Member Profile */}
            <Route path="/member-form" element={<MemberForm />} />                  {/* Add Member */}
            <Route path="/member-form/:id" element={<MemberForm />} />              {/* Edit Member */}
            <Route path="/member-profile/me" element={<MemberProfile />} />

            <Route path="/attendance" element={<EventAttendance />} /> 
            <Route path="/attendance/manage" element={<ManageAttendance />} /> 

            <Route path="/invoices/manage" element={<ManageInvoices />} />
            <Route path="/invoice/myInvoice" element={<MemberInvoice />} /> 

            {/*Event Routes*/}
            <Route path="/event" element={<Events />} />
            <Route path="/event-update/:id" element={<UpdateEvent />} />
            <Route path="/event-form" element={<CreateEvent />} />
            <Route path="/myevents" element={<MyEvents />} />
            

            {/*Announcement Routes*/}
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/announcement-update/:id" element={<UpdateAnnouncement />} />
            <Route path="/create-announcement" element={<CreateAnnouncement />} />
            <Route path= "/events" element={<Events /> } />
            <Route path= "/my-events" element= {<MyEvents />} />
            <Route path= "/admin/event-details/:eventId" element={ <AdminEventDetails /> } />
        </Routes>
    );
};

export default AppRoutes;
