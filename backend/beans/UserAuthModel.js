//This is Authentication Model
import mongoose from "mongoose";

const userAuthSchema = mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    dob: { type: Date, required: true },
    role: { type: String, enum: ['admin', 'staff', 'volunteer', 'member'] }
}, { timestamps: true });

const UserAuth = mongoose.model('UserAuth', userAuthSchema);

export default UserAuth;
