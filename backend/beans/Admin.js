//admin schema (domain object) also includes info coming from UserBase
import mongoose from "mongoose";
import UserBase from "./UserBase.js";

//admin schema extending usage of userBase
const adminSchema = mongoose.Schema(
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
    injuryWaiver: {
      type: Boolean,
      default: true,
    },
    photoVideoWaiver: {
      type: Boolean,
      default: true,
    },
    /* role just visible in userauth table
    role: {
      type: String,
      enum: ["admin", "super-admin"],
    },*/
  },
  { timestamps: true }
);//ends admin schema

adminSchema.add(UserBase.schema);
const Admin = mongoose.model('Admin', adminSchema);
export default Admin;