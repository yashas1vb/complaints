// ---------------------------------------------------------
// auth.routes.js - Routes for Officer Auth
// ---------------------------------------------------------

import express from "express";
import {
  officerSignup,
  officerLogin,
  verifyOfficer
} from "../controllers/auth.controller.js";

import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Officer registration (Admin use only or manual)
router.post("/officer-signup", officerSignup);

// Officer login
router.post("/officer-login", officerLogin);

// Verify JWT (Dashboard access)
router.get("/verify", authMiddleware, verifyOfficer);

export default router;
