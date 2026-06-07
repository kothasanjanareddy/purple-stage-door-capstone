// ===== Event Model (Events.js) =====
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  place: {
    type: String,
    required: true
  },
  time: {
    type: Date,
    required: true
  },
  description: {
    type: String
  },
  photo: {
    type: String
  },
  registrationLink: {
    type: String
  },
  
  // ===== Track Registered Users =====
  registrations: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'registrations.userModel', // ⚠️ CHANGED: Must point to userModel field
      },
      userModel: {  // ⚠️ NEW: This field holds the model name for populate
        type: String,
        required: true,
        enum: ['Member', 'Volunteer'], // Model names are CAPITALIZED
      },
      userType: {  // This is for your business logic (lowercase)
        type: String,
        required: true,
        enum: ['member', 'volunteer'],
      },
      registrationStatus: {
        type: String,
        enum: ["pending", "confirmed", "cancelled"],
        default: "pending",
      },
      registeredAt: {
        type: Date,
        default: Date.now,
      },
      confirmedAt: {
        type: Date,
      },
      cancelledAt: {
        type: Date,
      },
      notes: {
        type: String,
      },
    },
  ],
  
  maxCapacity: {
    type: Number,
    default: null,
  },
  
  registrationDeadline: {
    type: Date,
  },
  
  eventStatus: {
    type: String,
    enum: ["draft", "open", "closed", "cancelled", "completed"],
    default: "open",
  },
}, { timestamps: true });

// ===== INDEX for better query performance =====
eventSchema.index({ 'registrations.userId': 1, 'registrations.userType': 1 });
eventSchema.index({ time: 1 });
eventSchema.index({ eventStatus: 1 });

const Events = mongoose.model('Event', eventSchema);
export default Events;