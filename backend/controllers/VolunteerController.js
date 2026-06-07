
import Volunteer from '../beans/volunteer.js';
import Events from '../beans/Events.js'
import express, { request } from 'express';
import mongoose from "mongoose";
import exceljs from 'exceljs';
import UserAuth from '../beans/UserAuthModel.js';
import UserAuthMiddleware from '../userAuthMiddleware.js';
import bcrypt from "bcrypt";

const router = express.Router();

//Route to add a new volunteer
router.post('/', async (request, response) => {
    try{
        const {
            name,
            email,
            phone,
            primaryContact,
            dob,
            password,
            photoVideoWaiver,
            injuryWaiver,
            studioCommunicationsWaiver,
            classAttireWaiver,
            monthlyNewsletter,
        } = request.body;
        //For required fields in the bean, handling req fields
        if(
            !request.body.name || !request.body.email || !request.body.phone || 
            !request.body.primaryContact || !request.body.dob
        ){
            return response.status(400).send({
                message: 'Send all required fields: name, email, phone, primaryContact, date of birth',
            });
        }

        // Check if email already exists
        const emailExists = await UserAuth.findOne({ email });
        if (emailExists) {
            return response.status(400).json({ message: 'Email is already in use' });
        }

        // Format date on the backend
        const formatDate = (dateString) => {
            if(!dateString) return "";
            const date = new Date(dateString);
            return date.toISOString().split('T')[0];
        };

        const hashedPassword = await bcrypt.hash(password, 10);
        const userAuth = await UserAuth.create({
            email,
            password: hashedPassword,
            dob,
            role: 'volunteer'
        });
        
        //creating the new volunteer to be added
        const newVolunteer = await Volunteer.create({
            userAuthId: userAuth._id,
            email,
            name,
            phone,
            primaryContact,
            dob,
            photoVideoWaiver,
            injuryWaiver,
            studioCommunicationsWaiver,
            classAttireWaiver,
            monthlyNewsletter,
        });

        
        return response.status(201).send(newVolunteer);


    }
    catch (error){
        console.log(error.message);

        // Handle MongoDB duplicate key error (E11000)
        if (error.code === 11000 && error.keyPattern.email) {
            return response.status(400).json({ message: 'Email is already in use' });
        }

        response.status(500).send({ message: error.message});
    }
});

//For exporting volunteers data, kept and put at top of get:id because otherwise express thinks we want to fetch by id
router.get('/export', UserAuthMiddleware(['admin', 'staff']), async (request, response) => {
    try {
        //fetch all volunteers
        const volunteers = await Volunteer.find({}).populate('userAuthId');

        if(volunteers.length === 0){
            return response.status(404).json({message: 'No Volunteers Found'});
        }

        //new workbook and worksheet
        const workbook = new exceljs.Workbook();
        const worksheet = workbook.addWorksheet('Volunteers');

        //header of excel sheet
        worksheet.columns = [
            //{header: 'Database Id', key: '_id', width: 30},
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Phone', key: 'phone', width: 20 },
            { header: 'Date of Birth', key: 'dob', width: 20},
            //{ header: 'Age', key: 'age', width: 10 },
            { header: 'T-Shirt Size', key: 'tShirtSize', width: 15 },
            { header: 'Primary Contact', key: 'primaryContact', width: 25 },
            { header: 'Joined Date', key: 'createdAt', width: 25 }
        ];
        //rows
        volunteers.forEach((volunteer) => {
            worksheet.addRow(volunteer.toObject());
        });

        //response header - http for file download
        response.setHeader('Content-Type', 'application/vnd.openxmlformats-officedcument.spreadsheetml.sheet');
        response.setHeader('Content-Disposition', 'attachment; filename=volunteersData.xlsx');

        await workbook.xlsx.write(response);
        response.end();

    } catch (error) {
        console.error('Error exporting volunteers data : ', error.message);
        response.status(500).json({message: 'Failed to export volunteers', error: error.message});
    }
});

//route to view the list of all volunteers
router.get('/', UserAuthMiddleware(['admin', 'staff']), async (request, response) => {
    try{
        const {search} = request.query;
        let query = {};
        if(search){
            query = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            };
        }

        const volunteers = await Volunteer.find(query);

        return response.status(200).json(volunteers);
        
    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});

// Get the profile of the logged-in volunteer
router.get('/me', UserAuthMiddleware(['volunteer']), async (req, res) => {
    try {
        // req.user.id comes from the UserAuth token
        const volunteer = await Volunteer.findOne({ userAuthId: req.user.id }).populate('userAuthId');

        if (!volunteer) {
          return res.status(401).json({ message: "Session expired. Please log in again." });
        }

        return res.status(200).json(volunteer);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

//route to view an individual volunteer profile
router.get('/:id', UserAuthMiddleware(['admin', 'staff', 'volunteer']), async (request, response) => {
    try{
        const {id} = request.params;
        const volunteer = await Volunteer.findById(id);

        return response.status(200).json(volunteer);
    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});

//route to update a volunteer info
router.put('/:id', UserAuthMiddleware(['admin', 'staff', 'volunteer']), async (request, response) => {
    try {
        const { id } = request.params;
        const { name, email, phone, primaryContact, dob } = request.body;

        // Check required fields
        if (!name || !email || !phone || !primaryContact || !dob) {
            return response.status(400).json({
                message: 'Send all required fields: name, email, phone, primaryContact, date of birth',
            });
        }

        // Validate email format
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email)) {
            return response.status(400).json({ message: 'Invalid email format' });
        }

        // Validate phone number format
        const phoneRegex = /^\+?1?\s*(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/;
        if (!phoneRegex.test(phone)) {
            return response.status(400).json({ message: 'Invalid phone number format' });
        }

        // Convert id to ObjectId before checking email duplication
        const emailExists = await Volunteer.findOne({ 
            email, 
            _id: { $ne: new mongoose.Types.ObjectId(id) }  // Correct ObjectId conversion
        });

        if (emailExists) {
            return response.status(400).json({ message: 'Email is already in use' });
        }

        // Update volunteer
        const result = await Volunteer.findByIdAndUpdate(id, request.body, { new: true });

        if (!result) {
            return response.status(404).json({ message: 'Volunteer not found' });
        }

        //Also update DOB in linked UserAuth if exists
        if (result.userAuthId && dob) {
            await UserAuth.findByIdAndUpdate(result.userAuthId, { dob });
        }

        return response.status(200).json({ message: 'Volunteer updated successfully' });
    } 
    catch (error) {
        console.error(error.message);
        //response.status(500).json({ message: 'Internal server error' });

        // Return a more detailed error message to the client
        response.status(500).json({ 
        message: 'Internal server error', 
        error: error.message, // Include error message
        stack: error.stack,   // Include stack trace for debugging
    });
    }
});



//route to delete a volunteer
router.delete('/:id', UserAuthMiddleware(['admin', 'staff']), async (request, response) => {
    try{
        //fetching the volunteer based on specific id to delete
        const {id} = request.params;
        const result = await Volunteer.findByIdAndDelete(id);
 
        //error handling
        if(!result){
            return response.status(404).json({message: 'Volunteer not found'});
        }
        
        // also delete linked UserAuth if exists
        if (result.userAuthId) {
            await UserAuth.findByIdAndDelete(result.userAuthId);
        }

        //success
        return response.status(200).send({ message: 'Volunteer and linked UserAuth deleted successfully' });

    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});

//allow volunteers to update their consents
// update volunteer consents
router.put('/:id/consents', UserAuthMiddleware(['volunteer']), async (req, res) => {
    try {
        const { id } = req.params;
        const { photoVideoWaiver, injuryWaiver, studioCommunicationsWaiver, classAttireWaiver, monthlyNewsletter } = req.body;

        const updated = await Volunteer.findByIdAndUpdate(
            id,
            { photoVideoWaiver, injuryWaiver, studioCommunicationsWaiver, classAttireWaiver, monthlyNewsletter },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Volunteer not found" });
        }

        res.status(200).json({ message: "Consents updated successfully", volunteer: updated });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

// update volunteer hours
// Update volunteer hours (volunteer adds hours for an event)
router.put('/:id/hours', UserAuthMiddleware(['volunteer', 'admin', 'staff']), async (req, res) => {
  try {
    const { id } = req.params;
    const { eventId, hours } = req.body;

    if (!eventId || !hours) {
      return res.status(400).json({ message: "Event and hours are required" });
    }

    const event = await Events.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const updated = await Volunteer.findByIdAndUpdate(
      id,
      {
        $push: {
          volunteerHours: {
            eventId,
            eventTitle: event.title,
            hours,
            dateAdded: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    res.status(200).json({
      message: "Volunteer hours added successfully",
      volunteer: updated,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
});


// get volunteer hours (populated with event info)
router.get('/:id/hours', UserAuthMiddleware(['volunteer', 'admin', 'staff']), async (req, res) => {
    try {
        const { id } = req.params;

        const volunteer = await Volunteer.findById(id).populate('volunteerHours.eventId', 'title date');
        if (!volunteer) {
            return res.status(404).json({ message: "Volunteer not found" });
        }

        res.status(200).json(volunteer.volunteerHours || []);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

// delete a specific volunteer hour entry
router.delete('/:volunteerId/hours/:hourId', 
  UserAuthMiddleware(['volunteer', 'admin', 'staff']), 
  async (req, res) => {
    try {
      const { volunteerId, hourId } = req.params;

      const updated = await Volunteer.findByIdAndUpdate(
        volunteerId,
        { $pull: { volunteerHours: { _id: hourId } } },
        { new: true }
      );

      if (!updated) return res.status(404).json({ message: "Volunteer not found" });

      res.status(200).json({
        message: "Volunteer hour deleted successfully",
        volunteer: updated
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: error.message });
    }
  }
);


export default router;