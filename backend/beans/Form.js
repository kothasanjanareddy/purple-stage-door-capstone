import mongoose from "mongoose";

const formSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    formLink: {
      type: String,
      required: true,
      match: [
        /^(https?:\/\/[^\s/$.?#].[^\s]*)$/,
        "Please enter a valid URL for the form description",
      ],
    },
  },
  { timestamps: true }
);

const Form = mongoose.model("Form", formSchema);
export default Form;
