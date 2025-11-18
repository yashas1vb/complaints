// ---------------------------------------------------------
// Officer.js - Officer Login Model
// ---------------------------------------------------------

import mongoose from "mongoose";

const OfficerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true
    },

    password: {
      type: String,
      required: true
    },

    department: {
      type: String,
      default: "General"
    },

    role: {
      type: String,
      enum: ["Officer", "Admin"],
      default: "Officer"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Officer", OfficerSchema);
