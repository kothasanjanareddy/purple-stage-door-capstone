### Capstone Project - Purple Stage Door Productions
This project is an app and system designed for Purple Stage Door Productions with three user roles: Admin, Member, and Volunteer. 
The goal of the project is to streamline communication, organization, and tracking within the organization.

Admin: Can post announcements, manage member and volunteer information, track records, and view roles as both members and volunteers.
Member: Can view announcements, update attendance, and manage their personal profile.
Volunteer: Similar to members, with access to announcements and personal information updates.
The system is built to be device-responsive, ensuring easy access for users on any platform. 
It has been developed by utilizing a custom backend and frontend architecture (MERN stack) hosted on Render.

## My Role

I contributed to this team-based capstone project as part of Team Ascending. My responsibilities included supporting front-end development, testing, documentation, GitHub collaboration, project coordination, and final delivery preparation.

## My Contributions

- Supported responsive UI development for user-facing screens
- Helped document project features, testing notes, and technical workflows
- Participated in GitHub-based collaboration and version control
- Assisted in validating user flows for Admin, Member, and Volunteer roles
- Supported final project delivery, presentation preparation, and issue tracking


## Project Links:
    Frontend: https://purple-stage-door-productions-gnxl.onrender.com
    Backend: https://purple-stage-door-productions.onrender.com
 

## Local Development:
    Frontend: http://localhost:5173
    Backend: http://localhost:5000

## Running for local development
   1. Start backend - npm start
   2. Start frontend - npm run dev

### Created By - Team Ascending 

Everytime - make sure to have .env files setup for running and getting access to project.


#### Volunteer and Member Functionalities

The volunteer and member modules are designed to provide individual users with the ability to manage their personal profiles, record participation, and interact with event-related features in the Purple Stage Door Productions portal.

1. Profile Management

View Profile (/routes/MemberProfile.jsx, /routes/VolunteerProfile.jsx):
Allows logged-in users to view their profile details fetched securely from the database. Each profile is connected through a unique userAuthId reference ensuring that users only access their own information. The userAuth id is the one used while signing in and is matched to the reference in specific member, volunteer collection on backend (beans)

Edit / Update Profile Information (/controllers/MemberController.js, /controllers/VolunteerController.js):
Enables users to update personal details such as name, contact information, or consent preferences. Access control is managed through middleware (UserAuthMiddleware.js and specific controllers) to restrict updates to authorized users only.

Consent Management:
Upon profile creation, default consents (e.g., Photo/Video Waiver, Injury Waiver) are set automatically. Users can later review and modify these consents within their profiles, while administrators cannot alter these values on behalf of users.

2. Event and Attendance Management

Event Sign-Up:
Members and volunteers can register for available events. The form captures the event ID and user reference, storing both in related collections for tracking.

Input Attendance (/controllers/AttendanceController.js):
Allows users to check in and check out for events they’ve registered for. The system automatically records timestamps and associates attendance records with the user and selected event. They can be editied by admins.

Volunteer Hours Tracking (/controllers/VolunteerController.js):
Volunteers can log their service hours for completed events, including event details, date (automatically added), and a short description. Admins have the ability to review and, if necessary, correct logged hours.

3. Account and Authentication Integration

User Authentication (/beans/UserAuthModel.js):
Each user account (member, volunteer, or admin) is linked through a shared authentication model containing credentials and identifiers. Updates to shared attributes (e.g., date of birth or contact info) are synchronized across related collections to maintain data consistency.

Role-Based Access Control (userAuthMiddleware.js):
Middleware validates permissions for each endpoint, ensuring members and volunteers only access their own data while admins and super-admins have extended privileges.

## Admin Functionalities

The admin module provides comprehensive management capabilities for overseeing members, volunteers, events, and organizational operations within the Purple Stage Door Productions portal.

### 1. User Management

**View All Members and Volunteers** (`/routes/AdminDashboard.jsx`):
- Admins can access complete lists of registered members and volunteers
- Each user entry displays key information and provides quick access to detailed profiles
- Search and filter functionality helps locate specific users efficiently

**Add New Users** (`/controllers/MemberController.js`, `/controllers/VolunteerController.js`):
- Create new member or volunteer accounts through dedicated forms
- Automatically generates authentication credentials and links profiles to the UserAuth system
- Sets default consent values upon account creation

**Edit User Information** (`/routes/EditMember.jsx`, `/routes/EditVolunteer.jsx`):
- Update user details including contact information, emergency contacts, and organizational roles
- Cannot modify user consent preferences (only users can change their own consents)
- Changes are validated and synchronized across related collections

**Delete Users** (`/controllers/MemberController.js`, `/controllers/VolunteerController.js`):
- Remove user accounts when necessary with proper authorization checks
- Cascade deletion handles related records (attendance, hours, etc.)
- Maintains data integrity across the system

**Member and Volunteer Profiles** (`/routes/MemberProfile.jsx`, `/routes/VolunteerProfile.jsx`):
- View comprehensive profiles for any member or volunteer
- Access historical data including attendance records and volunteer hours
- Export or generate reports for individual users

### 2. Event Management

**Create Events** (`/controllers/EventController.js`):
- Schedule new events with details like name, date, time, location, and description
- Set event types (rehearsal, performance, meeting, etc.)
- Configure registration requirements and capacity limits

**Edit Events** (`/routes/EditEvent.jsx`):
- Modify event details before or after the event date
- Update event status (upcoming, ongoing, completed, cancelled)
- Adjust registration settings and participant lists

**Delete Events** (`/controllers/EventController.js`):
- Remove events from the system with proper cascade handling
- Maintains historical records for reporting purposes
- Notifies registered participants when events are cancelled

**View Event Details** (`/routes/EventDetails.jsx`):
- Access complete event information including registered participants
- Monitor attendance and check-in status in real-time
- Generate attendance reports and summaries

### 3. Attendance Management

**View Attendance Records** (`/controllers/AttendanceController.js`):
- Access attendance logs for all events and users
- Filter by date range, event type, or specific individuals
- Export attendance data for reporting and analysis

**Edit Attendance** (`/routes/EditAttendance.jsx`):
- Correct check-in/check-out times when necessary
- Mark attendance for users who attended but forgot to check in
- Add notes or explanations for attendance modifications

**Attendance Analytics** (`/routes/AdminDashboard.jsx`):
- View attendance trends and statistics
- Identify patterns in member/volunteer participation
- Generate reports for organizational planning

### 4. Volunteer Hours Management

**Review Logged Hours** (`/controllers/VolunteerController.js`):
- View all volunteer hour submissions across the organization
- Verify accuracy and completeness of hour logs
- Approve or request corrections for submitted hours

**Edit Volunteer Hours** (`/routes/EditVolunteerHours.jsx`):
- Correct errors in logged hours (date, duration, description)
- Add notes explaining modifications
- Maintain audit trail of all changes

**Hours Reporting** (`/routes/VolunteerReport.jsx`):
- Generate comprehensive reports on volunteer contributions
- Export data for grant applications and funding reports
- Track individual and organizational volunteer totals

### 5. Announcements Management

**Create Announcements** (`/controllers/AnnouncementController.js`):
- Post organization-wide announcements visible to all users
- Include title, content, priority level, and expiration date
- Option to send email notifications (if configured)

**Edit Announcements** (`/routes/EditAnnouncement.jsx`):
- Modify existing announcements as information changes
- Update priority or visibility settings
- Extend or shorten announcement display duration

**Delete Announcements** (`/controllers/AnnouncementController.js`):
- Remove outdated or irrelevant announcements
- Archive important announcements for historical reference
- Maintains clean, relevant information feed

### 6. System Administration

**Role Management** (`/beans/UserAuthModel.js`):
- Assign and modify user roles (Admin, Member, Volunteer)
- Super-admin role for highest-level system access
- Role-based permissions control feature access

**Audit Logs** (`userAuthMiddleware.js`):
- Track all administrative actions in the system
- Monitor user activity and system changes
- Maintain security and accountability

**Data Export and Reporting** (`/controllers/*Controller.js`):
- Generate custom reports for various data points
- Export user lists, attendance records, and volunteer hours
- Support multiple formats (CSV, PDF, Excel)

---

## Technical Architecture

### Backend Structure (`/backend`)

**Models/Beans** (`/beans/`):
- `UserAuthModel.js` - Authentication and user credentials
- `MemberModel.js` - Member-specific data schema
- `VolunteerModel.js` - Volunteer-specific data schema
- `EventModel.js` - Event information schema
- `AttendanceModel.js` - Attendance tracking schema
- `AnnouncementModel.js` - Announcement data schema

**Controllers** (`/controllers/`):
- `UserAuthController.js` - Authentication logic
- `MemberController.js` - Member CRUD operations
- `VolunteerController.js` - Volunteer CRUD operations
- `EventController.js` - Event management logic
- `AttendanceController.js` - Attendance processing
- `AnnouncementController.js` - Announcement management

**Middleware** (`/middleware/`):
- `userAuthMiddleware.js` - Authentication and authorization
- `errorHandler.js` - Centralized error handling
- `validation.js` - Input validation

**Routes** (`/routes/`):
- API endpoint definitions for all resources
- RESTful routing conventions
- Protected routes requiring authentication

### Frontend Structure (`/frontend`)

**Routes** (`/src/routes/`):
- Dashboard components for each user role
- Profile viewing and editing pages
- Event management interfaces
- Attendance and hours tracking forms
- Admin management panels

**Components** (`/src/components/`):
- Reusable UI components
- Form components with validation
- Navigation and layout components
- Data display tables and cards

**Services** (`/src/services/`):
- API integration layer
- HTTP request handlers
- Authentication service
- Data transformation utilities

**State Management:**
- React Context for global state
- Local state management with hooks
- Protected route components

---

## Database Schema

### Collections:
- **userauths** - Authentication credentials and role assignments
- **members** - Member profiles and information
- **volunteers** - Volunteer profiles and information
- **events** - Event details and scheduling
- **attendances** - Check-in/check-out records
- **announcements** - Organization announcements
- **volunteerhours** - Logged volunteer service hours

### Key Relationships:
- UserAuth (1) → (1) Member/Volunteer via `userAuthId`
- Event (1) → (Many) Attendance via `eventId`
- Member/Volunteer (1) → (Many) Attendance via user reference
- Volunteer (1) → (Many) VolunteerHours via volunteer reference

---

## Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Input validation and sanitization
- Protected API endpoints
- CORS configuration
- Secure credential storage

---

## Deployment

**Hosting Platform:** Render

**Frontend Deployment:**
- Build command: `npm run build`
- Publish directory: `dist`
- Auto-deploy on git push

**Backend Deployment:**
- Start command: `npm start`
- Auto-deploy on git push

**Database:**
- MongoDB Atlas cloud database
- Connection string stored in environment variables
- Automatic backups enabled


