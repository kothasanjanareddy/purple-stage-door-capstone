import express from "express";
import exceljs from "exceljs";
import Invoice from "../beans/Invoice.js";
import UserAuthMiddleware from "../userAuthMiddleware.js";
import Member from "../beans/member.js";


const router = express.Router();

// ADMIN – Adds or updates the payment record for members

//add new invoice record
router.post("/", UserAuthMiddleware(["staff", "admin"]), async (req, res) => {
  try {
    const { memberId, eventId, amount, description, status } = req.body;

    if (!memberId || !eventId || !amount) {
      return res.status(400).json({ message: "Missing required fields: memberId, eventId, amount" });
    }

    const newInvoice = await Invoice.create({
      memberId,
      eventId,
      amount,
      description,
      status: status || "Received",
      paymentRecordedDate: status === "Received" ? new Date() : null,
      updatedBy: req.user.id,
    });

    res.status(201).json({ message: "Invoice created successfully", invoice: newInvoice });
  } catch (error) {
    console.error("Error creating invoice:", error);
    res.status(500).json({ message: "Failed to create invoice", error: error.message });
  }
});


// Update Invoice 
router.put("/:id", UserAuthMiddleware(["admin", "staff"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, description, status } = req.body;

    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    invoice.amount = amount ?? invoice.amount;
    invoice.description = description ?? invoice.description;
    invoice.status = status ?? invoice.status;
    invoice.paymentRecordedDate = status === "Received" ? new Date() : null;
    invoice.updatedBy = req.user.id;

    await invoice.save();

    res.status(200).json({ message: "Invoice updated successfully", invoice });
  } catch (error) {
    console.error("Error updating invoice:", error);
    res.status(500).json({ message: "Failed to update invoice", error: error.message });
  }
});


//Admin - Get All Invoices (for dashboard)

router.get("/", UserAuthMiddleware(["admin", "staff"]), async (req, res) => {
  try {
    const invoices = await Invoice.find({})
      .populate("memberId", "name email")
      .populate("eventId", "title")
      .populate("updatedBy", "name");

    res.status(200).json(invoices);
  } catch (error) {
    console.error("Error fetching invoices:", error);
    res.status(500).json({ message: "Failed to fetch invoices", error: error.message });
  }
});


// Admin – View all invoices for a specific member

router.get("/member/:memberId", UserAuthMiddleware(["admin", "staff"]), async (req, res) => {
  try {
    const { memberId } = req.params;
    const invoices = await Invoice.find({ memberId })
      .populate("eventId", "title")
      .populate("updatedBy", "name");

    res.status(200).json(invoices);
  } catch (error) {
    console.error("Error fetching member invoices:", error);
    res.status(500).json({ message: "Failed to fetch member invoices", error: error.message });
  }
});


// member – Can View Own Invoices
router.get("/myInvoices", UserAuthMiddleware(["member", "admin", "staff"]), async (req, res) => {
  try {
    const member = await Member.findOne({ userAuthId: req.user.id }); // link user - member
    if (!member) return res.status(404).json({ message: "Member record not found" });

    const invoices = await Invoice.find({ memberId: member._id })
      .populate("eventId", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(invoices);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch invoices" });
  }
});


// Admin – Delete invoice (if wrong entry)

router.delete("/:id", UserAuthMiddleware(["admin", "staff"]), async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Invoice.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.status(200).json({ message: "Invoice deleted successfully" });
  } catch (error) {
    console.error("Error deleting invoice:", error);
    res.status(500).json({ message: "Failed to delete invoice", error: error.message });
  }
});

// Admin – Export all invoices to Excel

router.get("/export", UserAuthMiddleware(["admin", "staff"]), async (req, res) => {
  try {
    const invoices = await Invoice.find({})
      .populate("memberId", "name email")
      .populate("eventId", "title");

    if (invoices.length === 0) {
      return res.status(404).json({ message: "No invoices found" });
    }

    const workbook = new exceljs.Workbook();
    const worksheet = workbook.addWorksheet("Invoices");

    worksheet.columns = [
      { header: "Member Name", key: "memberName", width: 25 },
      { header: "Email", key: "email", width: 30 },
      { header: "Event Name", key: "title", width: 30 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Status", key: "status", width: 15 },
      { header: "Payment Recorded Date", key: "paymentRecordedDate", width: 25 },
      { header: "Description", key: "description", width: 40 },
    ];

    invoices.forEach((inv) => {
      worksheet.addRow({
        memberName: inv.memberId?.name,
        email: inv.memberId?.email,
        title: inv.eventId?.title,
        amount: inv.amount,
        status: inv.status,
        paymentRecordedDate: inv.paymentRecordedDate ? inv.paymentRecordedDate.toISOString().split("T")[0] : "",
        description: inv.description,
      });
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=invoicesRecord.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error exporting invoices:", error);
    res.status(500).json({ message: "Failed to export invoices", error: error.message });
  }
});

export default router;
