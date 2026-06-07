import express from 'express';
import bcrypt from 'bcrypt';
import exceljs from 'exceljs';
import Member from '../beans/member.js';
import UserAuth from '../beans/UserAuthModel.js';
import UserAuthMiddleware from '../userAuthMiddleware.js';

const router = express.Router();

// Export all members to Excel
router.get('/export', UserAuthMiddleware(['admin', 'staff']), async (req, res) => {
    try {
        const members = await Member.find({}).populate('userAuthId');

        if (members.length === 0) {
            return res.status(404).json({ message: 'No Members Found' });
        }

        const workbook = new exceljs.Workbook();
        const worksheet = workbook.addWorksheet('Members');

        worksheet.columns = [
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Phone', key: 'phone', width: 20 },
            { header: 'Date of Birth', key: 'dob', width: 20 },
            { header: 'Primary Contact', key: 'primaryContact', width: 25 },
            { header: 'Role', key: 'role', width: 20 },
            { header: 'Joined Date', key: 'createdAt', width: 25 }
        ];

        const formatDate = (date) => {
            if (!date) return '';
            return new Date(date).toISOString().split('T')[0];
        };

        members.forEach((member) => {
            worksheet.addRow({
                name: member.name,
                email: member.userAuthId?.email,
                phone: member.phone,
                dob: formatDate(member.dob),
                primaryContact: member.primaryContact,
                role: member.userAuthId?.role,
                createdAt: formatDate(member.createdAt),
            });
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            'attachment; filename=membersData.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Error exporting members data:', error.message);
        res.status(500).json({ message: 'Failed to export members', error: error.message });
    }
});

// Add a new member and linked UserAuth record
router.post('/', async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            primaryContact,
            dob,
            password,
            emergencyContact,
            photoVideoWaiver,
            injuryWaiver,
            studioCommunicationsWaiver,
            paymentsWaiver,
            monthlyNewsletter,
            status
        } = req.body;

        if (!name || !email || !phone || !primaryContact || !dob || !password) {
            return res.status(400).send({
                message: 'Send all required fields: name, email, phone, primary contact, date of birth, password'
            });
        }

        const existingUser = await UserAuth.findOne({ email });
        if (existingUser) {
            return res.status(409).send({ message: 'Email already in use' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userAuth = await UserAuth.create({
            email,
            password: hashedPassword,
            dob,
            role: 'member'
        });

        const newMember = await Member.create({
            userAuthId: userAuth._id,
            email,
            name,
            phone,
            primaryContact,
            dob,
            emergencyContact,
            photoVideoWaiver,
            injuryWaiver,
            studioCommunicationsWaiver,
            paymentsWaiver,
            monthlyNewsletter,
            status
        });

        return res.status(201).send(newMember);
    } catch (error) {
        console.error(error.message);
        res.status(500).send({ message: error.message });
    }
});

// Get all members
router.get('/', UserAuthMiddleware(['admin', 'staff']), async (req, res) => {
    try {
        const members = await Member.find({}).populate('userAuthId').lean();
        return res.status(200).json(members);
    } catch (error) {
        console.error(error.message);
        res.status(500).send({ message: error.message });
    }
});

// Get the profile of the logged-in member
router.get('/me', UserAuthMiddleware(['member']), async (req, res) => {
    try {
        // req.user.id comes from the UserAuth token
        const member = await Member.findOne({ userAuthId: req.user.id }).populate('userAuthId');
        
        if (!member) {
          return res.status(401).json({ message: "Session expired. Please log in again." });
        }

        return res.status(200).json(member);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

// Get a single member by Member ID
router.get('/:id', UserAuthMiddleware(['admin', 'staff', 'member']), async (req, res) => {
    try {
        const { id } = req.params;
        const member = await Member.findById(id).populate('userAuthId');

        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }

        return res.status(200).json(member);
    } catch (error) {
        console.error(error.message);
        res.status(500).send({ message: error.message });
    }
});

// Update a member
router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { dob, ...otherFields } = req.body; // extract dob if it exists
      const updatedMember = await Member.findByIdAndUpdate(id, req.body, {
        new: true,
      });

      if (!updatedMember) {
        return res.status(404).json({ message: "Member not found" });
      }

      //Also update DOB in linked UserAuth if exists
      if (updatedMember.userAuthId && dob) {
        await UserAuth.findByIdAndUpdate(updatedMember.userAuthId, { dob });
      }

      return res
        .status(200)
        .send({ message: "Member updated successfully", data: updatedMember });
    } catch (error) {
        console.error(error.message);
        res.status(500).send({ message: error.message });
    }
});

// Delete a member
router.delete('/:id', UserAuthMiddleware(['admin', 'staff']), async (req, res) => {
    try {
        const { id } = req.params;
        const deletedMember = await Member.findByIdAndDelete(id);

        if (!deletedMember) {
            return res.status(404).json({ message: 'Member not found' });
        }

        // also delete linked UserAuth if exists
        if (deletedMember.userAuthId) {
            await UserAuth.findByIdAndDelete(deletedMember.userAuthId);
        }

        //success
        return response.status(200).send({ message: 'Member and linked UserAuth deleted successfully' });

    } catch (error) {
        console.error(error.message);
        res.status(500).send({ message: error.message });
    }
});

//allow members to update their consents
// update member consents
router.put('/:id/consents', UserAuthMiddleware(['member']), async (req, res) => {
    try {
        const { id } = req.params;
        const { photoVideoWaiver, injuryWaiver, studioCommunicationsWaiver, paymentsWaiver, monthlyNewsletter } = req.body;

        const updated = await Member.findByIdAndUpdate(
            id,
            { photoVideoWaiver, injuryWaiver, studioCommunicationsWaiver, paymentsWaiver, monthlyNewsletter },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Member not found" });
        }

        res.status(200).json({ message: "Consents updated successfully", member: updated });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: error.message });
    }
});

export default router;
