import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  checkedInAt: { type: Date, required: true },
  checkedOutAt: { type: Date },
  description: { type: String, trim: true }
});

const attendanceSchema = new mongoose.Schema({
  userAuthId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserAuth",
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true
  },
  sessions: [sessionSchema] // multiple check-in/out records
}, { timestamps: true });

export default mongoose.model("Attendance", attendanceSchema);
