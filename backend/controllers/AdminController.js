//Routes for Admin to view all, add, edit, delete, and view individual

import Admin from '../beans/Admin.js';
import express, { request } from 'express';
import mongoose from "mongoose";
import exceljs from 'exceljs';
import UserAuth from '../beans/UserAuthModel.js';
import UserAuthMiddleware from '../userAuthMiddleware.js';
import bcrypt from "bcrypt";

const router = express.Router();

//Route to add a new admin
router.post('/', UserAuthMiddleware(['admin']), async (request, response) => {
    try{
        const { name, email, phone, primaryContact, dob, tShirtSize,
            password, photoVideoWaiver, injuryWaiver, role, image, anythingElse
        } = request.body;
        //For required fields in the bean, handling req fields
        if(
            !request.body.name || !request.body.email || !request.body.phone || 
            !request.body.primaryContact || !request.body.role || !request.body.dob
        ){
            return response.status(400).send({
                message: 'Send all required fields: name, email, phone, primary contact, role, date of birth',
            });
        }

        // Check if email already exists
        const emailExists = await Admin.findOne({ email: request.body.email });
        if (emailExists) {
            return response.status(400).json({ message: 'Email is already in use' });
        }
        
        // Format date on the backend - for validation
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
          role
        });

        //creating the new admin to be added
        const newAdmin = await Admin.create({
            userAuthId: userAuth._id,
            name,
            email,
            phone,
            dob,
            //age: request.body.age,
            tShirtSize,
            //role,
            anythingElse,
            primaryContact,
            photoVideoWaiver,
            injuryWaiver, 
            image  
        });

        return response.status(201).send(newAdmin);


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

//For exporting admins data, kept and put at top of get:id because otherwise express thinks we want to fetch by id
router.get('/export', UserAuthMiddleware(['admin']), async (request, response) => {
    try {
        //fetch all admins
        const admins = await Admin.find({}).populate('userAuthId');

        if(admins.length === 0){
            return response.status(404).json({message: 'No Admins/Staff Found'});
        }

        //new workbook and worksheet
        const workbook = new exceljs.Workbook();
        const worksheet = workbook.addWorksheet('Admins');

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
            { header: 'Role', key: 'role', width: 20},
            { header: 'Joined Date', key: 'createdAt', width: 25 }
        ];
        //rows
        admins.forEach((admin) => {
            worksheet.addRow(admin.toObject());
        });

        //response header - http for file download
        response.setHeader('Content-Type', 'application/vnd.openxmlformats-officedcument.spreadsheetml.sheet');
        response.setHeader('Content-Disposition', 'attachment; filename=adminsData.xlsx');

        await workbook.xlsx.write(response);
        response.end();

    } catch (error) {
        console.error('Error exporting admins/staff data : ', error.message);
        response.status(500).json({message: 'Failed to export admins', error: error.message});
    }
});

//route to view the list of all admins
router.get('/', UserAuthMiddleware(['admin']), async (request, response) => {
    try{
        const admins = await Admin.find({}).populate('userAuthId', 'role email');;

        return response.status(200).json(admins);
        
    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});

// Get the profile of the logged-in admin
router.get('/me', UserAuthMiddleware(['staff', 'admin']), async (req, res) => {
    try {
        // req.user.id comes from the UserAuth token
        const admin = await Admin.findOne({ userAuthId: req.user.id }).populate('userAuthId');

        if (!admin) {
          return res.status(401).json({ message: "Session expired. Please log in again." });
        }

        return res.status(200).json(admin);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

//route to view an individual admin profile
router.get('/:id', UserAuthMiddleware(['staff', 'admin']), async (request, response) => {
    try{
        const {id} = request.params;
        const admin = await Admin.findById(id).populate('userAuthId', 'role email');;

        return response.status(200).json(admin);
    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});


//route to update an admin info
router.put('/:id', UserAuthMiddleware(['staff', 'admin']), async (request, response) => {
    try {
      const { id } = request.params;
      const { name, email, phone, primaryContact, dob, role } = request.body;

      // Check required fields
      if (!name || !email || !phone || !primaryContact || !dob) {
        return response.status(400).json({
          message:
            "Send all required fields: name, email, phone, primaryContact, date of birth",
        });
      }

      // Validate email format
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(email)) {
        return response.status(400).json({ message: "Invalid email format" });
      }

      // Validate phone number format
      const phoneRegex = /^\+?1?\s*(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/;
      if (!phoneRegex.test(phone)) {
        return response
          .status(400)
          .json({ message: "Invalid phone number format" });
      }

      // Convert id to ObjectId before checking email duplication
      const emailExists = await Admin.findOne({
        email,
        _id: { $ne: new mongoose.Types.ObjectId(id) }, // Correct ObjectId conversion
      });

      if (emailExists) {
        return response
          .status(400)
          .json({ message: "Email is already in use" });
      }

      // Update admin
      const result = await Admin.findByIdAndUpdate(id, request.body, {
        new: true,
      });

      if (!result) {
        return response.status(404).json({ message: "Admin/staff not found" });
      }

      //Also update DOB in linked UserAuth if exists
      if (result.userAuthId && dob) {
        await UserAuth.findByIdAndUpdate(result.userAuthId, { dob });
      }

      // Update linked UserAuth role
      if (result.userAuthId) {
        const updateFields = { dob };
        if (role) updateFields.role = role;

        await UserAuth.findByIdAndUpdate(result.userAuthId, updateFields);
      }

      return response
        .status(200)
        .json({ message: "Admin/Staff updated successfully" });
    } 
    catch (error) {
        console.error(error.message);

        // Return a more detailed error message to the client
        response.status(500).json({ 
        message: 'Internal server error', 
        error: error.message, // Include error message
        stack: error.stack,   // Include stack trace for debugging
    });
    }
});



//route to delete a admin
router.delete('/:id', UserAuthMiddleware(['admin']), async (request, response) => {
    try{
        //fetching the admin based on specific id to delete
        const {id} = request.params;
        const result = await Admin.findById(id);
 
        //error handling - if admin not found
        if(!result){
            return response.status(404).json({message: 'Admin not found'});
        }

        //check if the admin has a role of ADMIN, and handle deletion if there's a single admin to not delete it
        if(result.role === 'ADMIN'){
            //count the  admins
            const AdminCount = await Admin.countDocuments({role: 'ADMIN'});

            //prevent deletion if <1
            if(AdminCount <= 1){
                return response.status(400).json({message: 'Cannot delete the only ADMIN'});
            }
        }

        //final deletion
        await Admin.findByIdAndDelete(id);
        
        // also delete linked UserAuth if exists
        if (result.userAuthId) {
            await UserAuth.findByIdAndDelete(result.userAuthId);
        }

        //success
        return response.status(200).send({ message: 'Admin and linked UserAuth deleted successfully' });
    }
    catch(error){
        console.log(error.message);
        response.status(500).send({ message: error.message});
    }
});

//allow admins to update their consents
// update admins consents
router.put('/:id/consents', UserAuthMiddleware(['staff', 'admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const { photoVideoWaiver, injuryWaiver } = req.body;

        const updated = await Admin.findByIdAndUpdate(
            id,
            { photoVideoWaiver, injuryWaiver },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.status(200).json({ message: "Consents updated successfully", staff: updated });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});


export default router;