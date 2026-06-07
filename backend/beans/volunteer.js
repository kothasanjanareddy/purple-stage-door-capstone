//Volunteer schema (domain object) including info coming from UserBase.js
import mongoose from "mongoose";
import UserBase from "./UserBase.js";

//volunteer schema extending on userbase
const volunteerSchema = mongoose.Schema(
  {
    // Link to UserAuth document
    userAuthId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserAuth",
      required: true, // every member must have a matching UserAuth record
      unique: true, // 1-to-1 relationship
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
    },
    classAttireWaiver: {
      type: Boolean,
    },
    monthlyNewsletter: {
      type: Boolean,
    },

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
    volunteerHours: [
      {
        eventId: {type: mongoose.Schema.Types.ObjectId, ref: "Events"},
        eventTitle: {type: String},
        hours: {type: Number, required: true},
        dateAdded: {type: Date, default: Date.now},
      },
    ],
  },
  {timestamps: true}
);

volunteerSchema.add(UserBase.schema);
const Volunteer = mongoose.model("Volunteer", volunteerSchema);
export default Volunteer;
