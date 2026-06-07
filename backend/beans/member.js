import mongoose from "mongoose";
//import userBaseSchema from "./UserBase.js"; // Import schema, not model
import UserBase from "./UserBase.js"; // *Importing the whole model

// Member schema extending UserBase
const memberSchema = new mongoose.Schema(
  {
    //...userBaseSchema.obj, // Spreads UserBase fields into Member schema

    // Link to UserAuth document
    userAuthId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserAuth",      
      required: true,       // every member must have a matching UserAuth record
      unique: true,         // 1-to-1 relationship
    },

    primaryContact: {
      type: String,
      required: true,
    },
    photoVideoWaiver: {
      type: Boolean,
      default: true,
    },
    injuryWaiver: {
      type: Boolean,
      default: true,
    },
    studioCommunicationsWaiver: {
      type: Boolean,
      default: false,
    },
    paymentsWaiver: {
      type: Boolean,
      default: false,
    },
    monthlyNewsletter: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
    emergencyContact: {
      name: { type: String, required: true },
      phone: {
        type: String,
        required: true,
        minLength: 10,
        maxLength: 15,
       // match: [/^\+?[0-9]{10,15}$/, "Invalid phone number format"],
       match: [/^\+?1?\s*(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/,"Please enter a valid canadian phone number"]
      },
      relationship: { type: String, required: true },
    },
    clockInOutHistory: [
      {
        clockInTime: { type: Date },
        clockOutTime: { type: Date },
        duration: { type: Number }, // Stored in hours or minutes
      },
    ],
    totalHoursWorked: { type: Number, default: 0 },

    // ===== NEW: Event Registration Tracking =====
    eventRegistrations: [
      {
        eventId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Event",
          required: true,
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
          type: String, // Optional: for admin notes or cancellation reasons
        },
      },
    ],
    // ============================================
  },
  { timestamps: true } // Adds createdAt and updatedAt fields automatically
);

//*adding userbase model
memberSchema.add(UserBase.schema);

// Creating the Member model
const Member = mongoose.model("Member", memberSchema);
export default Member;