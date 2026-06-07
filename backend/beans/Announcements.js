// Announcement Model
import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  photo: {
    type: String
  },
  
}, { timestamps: true });

const Announcements = mongoose.model('Announcement', announcementSchema);
export default Announcements;