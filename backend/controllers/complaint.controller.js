// ---------------------------------------------------------
// complaint.controller.js - Handles Complaint Logic
// ---------------------------------------------------------

import Complaint from "../models/complaint.js";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const PYTHON_MODEL_URL =
  process.env.PYTHON_MODEL_URL || "http://localhost:7000/predict";

/* ---------------------------------------------------------
   @desc    Submit a new complaint
   @route   POST /api/complaints
--------------------------------------------------------- */
export const submitComplaint = async (req, res) => {
  try {
    const {
      subject,
      department,
      description,
      place,
      date,
      latitude,
      longitude,
      citizenName,
      citizenMobile,
      citizenEmail,
      citizenAddress,
      citizenCity,
      citizenState,
      citizenPIN,
    } = req.body;

    // ---------------- IMAGE FROM MULTER ----------------
    let savedImageFilename = req.file ? req.file.filename : null;

    // ---------------- AI MODEL: TEXT-ONLY ----------------
    let aiCategory = "Unknown";
    let aiUrgency = "Medium";

    try {
      const mlResponse = await axios.post(PYTHON_MODEL_URL, {
        text: description, // only text now
      });

      aiCategory = mlResponse.data.category ?? aiCategory;
      aiUrgency = mlResponse.data.urgency ?? aiUrgency;

    } catch (err) {
      console.error("⚠️ ML Model Error:", err.message);
    }

    // ---------------- SAVE TO DB ----------------
    const newComplaint = new Complaint({
      subject,
      department,
      description,
      place,
      incidentDate: date,
      latitude,
      longitude,
      citizenInfo: {
        name: citizenName,
        mobile: citizenMobile,
        email: citizenEmail,
        address: citizenAddress,
        city: citizenCity,
        state: citizenState,
        pin: citizenPIN,
      },
      imageUrl: savedImageFilename
        ? `/uploads/complaint_images/${savedImageFilename}`
        : null,
      category: aiCategory,
      urgency: aiUrgency,
      status: "Pending",
    });

    await newComplaint.save();

    return res.json({
      success: true,
      message: "Complaint submitted successfully",
      complaint: newComplaint,
    });

  } catch (error) {
    console.error("❌ Error submitting complaint:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

/* ---------------------------------------------------------
   @desc    Get all complaints
--------------------------------------------------------- */
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    return res.json({ success: true, complaints });

  } catch (error) {
    console.error("❌ Fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaints",
    });
  }
};

/* ---------------------------------------------------------
   @desc    Get complaint by ID
--------------------------------------------------------- */
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res
        .status(404)
        .json({ success: false, message: "Complaint not found" });
    }

    return res.json({ success: true, complaint });

  } catch (error) {
    console.error("❌ Fetch ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint",
    });
  }
};
