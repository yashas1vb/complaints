// ---------------------------------------------------------
// officer.controller.js - Officer Dashboard Logic
// ---------------------------------------------------------

import Complaint from "../models/complaint.js";
import Officer from "../models/officer.js";

/* ---------------------------------------------------------
   @desc    Fetch complaints with advanced filters
   @route   GET /api/officer
--------------------------------------------------------- */
export const getDashboardComplaints = async (req, res) => {
  try {
    const { department, category, urgency, status } = req.query;

    let query = {};

    if (department) query.department = department;
    if (category) query.category = category;
    if (urgency) query.urgency = urgency;
    if (status) query.status = status;

    const complaints = await Complaint.find(query).sort({ createdAt: -1 });

    res.json({ success: true, complaints });

  } catch (error) {
    console.error("Dashboard Fetch Error:", error);
    res.status(500).json({ success: false, message: "Failed to load dashboard" });
  }
};

/* ---------------------------------------------------------
   @desc    Update Complaint Status
   @route   PUT /api/officer/update-status/:id
--------------------------------------------------------- */
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatus = ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"];

    if (!validStatus.includes(status)) {
      return res.json({ success: false, message: "Invalid status" });
    }

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    res.json({
      success: true,
      message: "Complaint status updated",
      complaint: updated
    });

  } catch (error) {
    console.error("Status Update Error:", error);
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

/* ---------------------------------------------------------
   @desc    Assign Complaint to Officer
   @route   PUT /api/officer/assign/:id
--------------------------------------------------------- */
export const assignComplaint = async (req, res) => {
  try {
    const officerId = req.user.id; // Logged in officer
    const officer = await Officer.findById(officerId).select("-password");

    if (!officer) {
      return res.status(404).json({ success: false, message: "Officer not found" });
    }

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        status: "Assigned",
        assignedOfficer: {
          id: officer._id,
          name: officer.name,
          department: officer.department
        }
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    res.json({
      success: true,
      message: "Complaint assigned to officer",
      complaint: updated
    });

  } catch (error) {
    console.error("Assignment Error:", error);
    res.status(500).json({ success: false, message: "Assignment failed" });
  }
};
