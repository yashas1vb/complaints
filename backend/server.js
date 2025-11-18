// ---------------------------------------------
// server.js - Main Express Entry Point
// ---------------------------------------------

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";

// Import Routes
import complaintRoutes from "./routes/complaint.routes.js";
import authRoutes from "./routes/auth.routes.js";
import officerRoutes from "./routes/officer.routes.js";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Fix ES module dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------------- MIDDLEWARE ----------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------- STATIC UPLOADS ----------------
// This allows frontend, AI server, and browser to access images properly
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ---------------- API ROUTES FIRST ----------------
app.use("/api/complaints", complaintRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/officer", officerRoutes);

// ---------------- FRONTEND SERVING ----------------
// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// Catch-all: any route not starting with /api goes to frontend
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/citizen/index.html"));
});

// ---------------- START SERVER ----------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Uploads available at http://localhost:${PORT}/uploads`);
});
