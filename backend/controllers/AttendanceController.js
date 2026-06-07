import express from "express";
import Attendance from "../beans/attendance.js";
import UserAuthMiddleware from '../userAuthMiddleware.js';
import exceljs from 'exceljs';
import Events from '../beans/Events.js'

const router = express.Router();


// CHECK-IN (create new session)
router.post("/checkin", async (req, res) => {
  const { userAuthId, eventId } = req.body;

  //for error handling
  console.log("Check-in body:", req.body);

  try {
    //fetching events list
    const event = await Events.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    //Prevent check-in before event start
    if (new Date() < new Date(event.time)) {
      return res.status(400).json({ message: "Check-in not allowed before event start" });
    }

    //create attendance record
    let record = await Attendance.findOne({ userAuthId, eventId });

    // If no record yet, create one
    if (!record) {
      record = new Attendance({ userAuthId, eventId, sessions: [] });
    }

    // Check if currently checked in (no checkout yet)
    const activeSession = record.sessions.find(s => !s.checkedOutAt);
    if (activeSession) {
      return res.status(400).json({ message: "You are already checked in!" });
    }

    // Add a new session
    record.sessions.push({ checkedInAt: new Date(), description: req.body.description || ""  });
    await record.save();

    res.json({ message: "Checked in successfully", record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// CHECK-OUT (close last open session)
router.post("/checkout", async (req, res) => {
  const { userAuthId, eventId } = req.body;

  try {
    const record = await Attendance.findOne({ userAuthId, eventId });

    if (!record) {
      return res.status(400).json({ message: "No attendance record found" });
    }

    // Find last session without checkout
    const activeSession = record.sessions.find(s => !s.checkedOutAt);
    if (!activeSession) {
      return res.status(400).json({ message: "You must check in first" });
    }

    activeSession.checkedOutAt = new Date();
    await record.save();

    res.json({ message: "Checked out successfully", record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET USER ATTENDANCE
router.get("/user/:userAuthId", async (req, res) => {
  try {
    const records = await Attendance.find({ userAuthId: req.params.userAuthId })
      .populate("eventId", "title date place")
      .sort({ updatedAt: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL ATTENDANCE (for admin / super-admin)
router.get("/", async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("userAuthId", "email name role")
      .populate("eventId", "title date")
      .sort({ updatedAt: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------ EDIT / UPDATE ATTENDANCE ------------------
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const updatedAttendance = await Attendance.findByIdAndUpdate(
      id,
      req.body, // can include updated sessions, description, etc.
      { new: true }
    )
      .populate("userAuthId", "email name")
      .populate("eventId", "title date");

    if (!updatedAttendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    res.json({ message: "Attendance updated successfully", record: updatedAttendance });
  } catch (err) {
    console.error("Error updating attendance:", err);
    res.status(500).json({ error: err.message });
  }
});


//--Export Functionality - exporting the list of attendance in the form of excel sheet
router.get("/export", UserAuthMiddleware(["staff", "admin"]), async (req, res) => {
    try {
      // Fetch all attendance records with populated fields
      const attendanceRecords = await Attendance.find({})
        .populate("userAuthId", "name email role")
        .populate("eventId", "title")
        .sort({ updatedAt: -1 });

      if (attendanceRecords.length === 0) {
        return res.status(404).json({ message: "No Attendance Records Found" });
      }

      // Create workbook and worksheet
      const workbook = new exceljs.Workbook();
      const worksheet = workbook.addWorksheet("Attendance List");

      // Define columns
      worksheet.columns = [
        { header: "Email", key: "email", width: 30 },
        { header: "Role", key: "role", width: 20 },
        { header: "Event Name", key: "event", width: 30 },
        { header: "Check In", key: "checkIn", width: 25 },
        { header: "Check Out", key: "checkOut", width: 25 },
        { header: "Description / Notes", key: "description", width: 40 },
      ];

      // Add rows for each session
      attendanceRecords.forEach((record) => {
        const { userAuthId, eventId, sessions } = record;
        sessions.forEach((session) => {
          worksheet.addRow({
            email: userAuthId?.email || "—",
            role: userAuthId?.role || "—",
            event: eventId?.title || "—",
            checkIn: session.checkedInAt ? new Date(session.checkedInAt).toLocaleString() : "—",
            checkOut: session.checkedOutAt ? new Date(session.checkedOutAt).toLocaleString() : "—",
            description: session.description || "—",
          });
        });
      });

      // Set HTTP headers for download
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=AttendanceList.xlsx"
      );

      // Write file to response
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      console.error("Error exporting attendance list:", error);
      res
        .status(500)
        .json({ message: "Failed to export attendance list", error: error.message });
    }
  }
)


export default router;