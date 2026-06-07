//to handle all the routes for backend
// routes.js
import express from 'express';
import VolunteerController from './controllers/VolunteerController.js';
import AdminController from './controllers/AdminController.js';
import MemberController from './controllers/MemberController.js';
import FormController from './controllers/FormController.js';
import { 
  createEvent, 
  getEvents, 
  getEventById, 
  updateEvent, 
  deleteEvent,
  registerForEvent,
  getEventRegistrations,
  updateRegistrationStatus,
  cancelRegistration,
  getUserRegistrations
} from './controllers/EventController.js';

import { 
  createAnnouncement, 
  getAnnouncements, 
  getAnnouncementById, 
  updateAnnouncement, 
  deleteAnnouncement 
} from './controllers/AnnouncementController.js';

import UserAuthMiddleware from './userAuthMiddleware.js';  
import UserAuthController from './controllers/UserAuthController.js';

import AttendanceController from './controllers/AttendanceController.js';
import InvoiceController from './controllers/InvoiceController.js';

const router = express.Router();

// ===== AUTH ROUTES (First - no conflicts) =====
router.post('/auth/signin', UserAuthController.signIn);
router.post('/auth/signup', UserAuthController.signUp);
router.post('/auth/forgot-password', UserAuthController.forgotPassword);

router.use('/form', FormController);


// Allow logged-in members to view their own profile
router.use('/members', MemberController);
router.use('/volunteers', VolunteerController);
router.use('/admins', AdminController);

//Attendance for members and volunteers
router.use('/attendance', AttendanceController);

//Invoices of members
router.use('/invoice', InvoiceController);

//router.use('/admins', UserAuthMiddleware(['super-admin']), AdminController);                                  //super-admin can access admins
//router.use('/members', UserAuthMiddleware(['admin', 'super-admin']), MemberController);                       //admin and super-admin can access members
//router.use('/volunteers', UserAuthMiddleware(['admin', 'super-admin']), VolunteerController);                 //admin and super-admin can access volunteers


// Event routes - Complete CRUD
router.post('/events',createEvent);
router.get('/events', getEvents);  // Public route
router.get('/events/:id', getEventById);  // Public route
// ===== EVENT REGISTRATION ROUTES (MUST BE BEFORE OTHER EVENT ROUTES) =====
// CRITICAL: These specific routes MUST come before /events/:id
console.log('📋 Registering event registration routes...');

router.post('/events/:id/register', (req, res, next) => {
  console.log('🎯 HIT: /events/:id/register');
  console.log('Event ID:', req.params.id);
  console.log('Body:', req.body);
  next();
}, registerForEvent);

router.get('/events/my-registrations/:userId', (req, res, next) => {
  console.log('🎯 HIT: /events/my-registrations/:userId');
  next();
}, getUserRegistrations);

router.get('/events/:id/registrations', (req, res, next) => {
  console.log('🎯 HIT: /events/:id/registrations');
  next();
}, getEventRegistrations);

router.patch('/events/:eventId/registrations/:registrationId', (req, res, next) => {
  console.log('🎯 HIT: PATCH /events/:eventId/registrations/:registrationId');
  next();
}, updateRegistrationStatus);

router.delete('/events/:eventId/registrations/:userId', (req, res, next) => {
  console.log('🎯 HIT: DELETE /events/:eventId/registrations/:userId');
  next();
}, cancelRegistration);

// ===== EVENT CRUD ROUTES =====
router.post('/events', createEvent);
router.get('/events', getEvents);
router.get('/events/:id', getEventById);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);

// ===== ANNOUNCEMENT ROUTES =====
router.post('/announcements', createAnnouncement);
router.get('/announcements', getAnnouncements);
router.get('/announcements/:id', getAnnouncementById);
router.put('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// ===== USER ROUTES (LAST - Can have catch-all patterns) =====
// These come LAST because they might have routes like /:id that could conflict
router.use('/members', MemberController);
router.use('/volunteers', VolunteerController);
router.use('/admins', AdminController);

//router.use('/admins', UserAuthMiddleware(['super-admin']), AdminController);
//router.use('/members', UserAuthMiddleware(['admin', 'super-admin']), MemberController);
//router.use('/volunteers', UserAuthMiddleware(['admin', 'super-admin']), VolunteerController);

console.log('✅ All routes registered');

export default router;