import express from "express";
import mongoose from "mongoose";
import Form from "../beans/Form.js";
import UserAuthMiddleware from "../userAuthMiddleware.js";

const router = express.Router();


/* 
   Add a new form for viewing
   Access: Staff / Admin
*/
router.post("/", UserAuthMiddleware(["staff", "admin"]), async (req, res) => {
  try {
    const { title, formLink } = req.body;

    if (!title || !formLink) {
      return res.status(400).json({ message: "Both title and formLink are required" });
    }

    const urlRegex = /^(https?:\/\/[^\s/$.?#].[^\s]*)$/;
    if (!urlRegex.test(formLink)) {
      return res.status(400).json({ message: "Invalid URL format" });
    }

    const newForm = new Form({ title, formLink });
    await newForm.save();

    return res.status(201).json({ message: "Form created successfully", form: newForm });
  } catch (error) {
    console.error("Error creating form:", error.message);
    res.status(500).json({ message: error.message });
  }
});


/* 
   Get a single form by ID
   Access: Staff / Admin
 */
router.get("/:id",  async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid form ID" });
    }

    const form = await Form.findById(id);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    return res.status(200).json(form);
  } catch (error) {
    console.error("Error fetching form:", error.message);
    res.status(500).json({ message: error.message });
  }
});


/* 
   ROUTE: Get all forms
   Access: Staff / Admin
 */
router.get("/", UserAuthMiddleware(["staff", "admin", "volunteer"]), async (req, res) => {
  try {
    const forms = await Form.find().sort({ createdAt: -1 }); // latest first
    res.status(200).json(forms);
  } catch (error) {
    console.error("Error fetching forms:", error.message);
    res.status(500).json({ message: error.message });
  }
});


/* 
   ROUTE: Edit a form
   Access: Staff / Admin
 */
router.put("/:id", UserAuthMiddleware(["staff", "admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, formLink, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid form ID" });
    }

    if (!title || !formLink) {
      return res.status(400).json({ message: "Both title and formLink are required" });
    }

    const urlRegex = /^(https?:\/\/[^\s/$.?#].[^\s]*)$/;
    if (!urlRegex.test(formLink)) {
      return res.status(400).json({ message: "Invalid URL format" });
    }

    const updatedForm = await Form.findByIdAndUpdate(
      id,
      { title, formLink, status },
      { new: true }
    );

    if (!updatedForm) {
      return res.status(404).json({ message: "Form not found" });
    }

    return res.status(200).json({ message: "Form updated successfully", form: updatedForm });
  } catch (error) {
    console.error("Error updating form:", error.message);
    res.status(500).json({ message: error.message });
  }
});

/*
   ROUTE: Delete a form
   Access: Admin only or staff
*/
router.delete("/:id", UserAuthMiddleware(["admin","staff"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid form ID" });
    }

    const form = await Form.findById(id);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    await Form.findByIdAndDelete(id);

    return res.status(200).json({ message: "Form deleted successfully" });
  } catch (error) {
    console.error("Error deleting form:", error.message);
    res.status(500).json({ message: error.message });
  }
});

export default router;
