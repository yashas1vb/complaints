// ---------------------------------------------------------
// Complaint.js - MongoDB Schema for Complaints
// ---------------------------------------------------------

import mongoose from "mongoose";

const ComplaintSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    department: { type: String, default: "General" },
    description: { type: String, required: true },

    place: { type: String, required: true },
    incidentDate: { type: Date },

    // Citizen Details
    citizenInfo: {
      name: { type: String, required: true },
      mobile: { type: String, required: true },
      email: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      pin: { type: String }
    },

    // AI Classification Fields
    category: { type: String, default: "Uncategorized" },
    urgency: { type: String},

    // Image
    imageUrl: { type: String, default: null },

    // GPS Coordinates
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },

    // ⚡ Assigned Officer (NEW FIELD)
    assignedOfficer: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Officer", default: null },
      name: { type: String, default: null },
      department: { type: String, default: null }
    },

    // Complaint Status
    status: {
      type: String,
      enum: ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", ComplaintSchema);
