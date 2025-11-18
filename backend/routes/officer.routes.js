// ---------------------------------------------------------
// officer.routes.js - Officer Dashboard APIs
// ---------------------------------------------------------

import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  getDashboardComplaints,
  updateComplaintStatus,
  assignComplaint
} from "../controllers/officer.controller.js";

const router = express.Router();

// Get all complaints (officer dashboard)
router.get("/", authMiddleware, getDashboardComplaints);

// Update complaint status
router.put("/update-status/:id", authMiddleware, updateComplaintStatus);

// Assign complaint to officer
router.put("/assign/:id", authMiddleware, assignComplaint);

export default router;
