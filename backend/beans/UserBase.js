//this class contains the properties that are same for all three roles - admin, member and volunteer
//reduces code redundancy
import mongoose from "mongoose";

//creating userbase schema
const userBaseSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,"Please enter a valid email address"]   //email regex
            ///^ [a-zA-Z0-9._%+-] + @[a-zA-Z0-9.-] + \.[a-zA-Z]{2,} $/
        }, 
        image: {
            type: String,
            required: false,
        },
        phone: {
            type: String,
            required: true,
            match: [/^\+?1?\s*(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/,"Please enter a valid canadian phone number"]  //phone regex, specifically CA numbers
            ///^ \+?1? \s* ( \(\d{3}\) | \d{3} ) [-.\s]? \d{3} [-.\s]? \d{4} $/
        },
        dob: {
            type: Date,
            required: true,
        },
        /*age: {
            type: Number
        },*/
        tShirtSize: {
            type: String,
            enum: ["SMALL", "MEDIUM", "LARGE"],
        },
        anythingElse: {
            type: String,
        }
    },
    { timestamps: true } // Adds createdAt and updatedAt fields automatically
);

const UserBase = mongoose.model('UserBase', userBaseSchema);
export default UserBase;