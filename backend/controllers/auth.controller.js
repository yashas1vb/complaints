// ---------------------------------------------------------
// auth.controller.js - Officer Signup / Login
// ---------------------------------------------------------

import Officer from "../models/officer.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

// ------------------------ SIGNUP ------------------------
export const officerSignup = async (req, res) => {
  try {
    const { name, email, password, department, role } = req.body;

    // Check if officer already exists
    const existing = await Officer.findOne({ email });
    if (existing)
      return res.json({ success: false, message: "Officer already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const officer = await Officer.create({
      name,
      email,
      password: hashedPassword,
      department,
      role
    });

    res.json({
      success: true,
      message: "Officer registered successfully",
      officer
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------------ LOGIN ------------------------
export const officerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const officer = await Officer.findOne({ email });

    if (!officer)
      return res.json({ success: false, message: "Officer not found" });

    // Verify password
    const isMatch = await bcrypt.compare(password, officer.password);
    if (!isMatch)
      return res.json({ success: false, message: "Invalid password" });

    // Generate token
    const token = jwt.sign(
      { id: officer._id, role: officer.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      officer
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------------ VERIFY SESSION ------------------------
export const verifyOfficer = async (req, res) => {
  res.json({ success: true, officer: req.user });
};
