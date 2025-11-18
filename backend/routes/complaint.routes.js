// ---------------------------------------------------------
// complaint.routes.js - Complaint API Routes
// ---------------------------------------------------------

import express from "express";
import multerUpload from "../middleware/upload.js";
import {
  submitComplaint,
  getAllComplaints,
  getComplaintById
} from "../controllers/complaint.controller.js";

const router = express.Router();

// Create a new complaint (with image upload)
router.post("/", multerUpload.single("image"), submitComplaint);

// Fetch all complaints (for officer dashboard)
router.get("/", getAllComplaints);

// Fetch a specific complaint by ID
router.get("/:id", getComplaintById);

export default router;
