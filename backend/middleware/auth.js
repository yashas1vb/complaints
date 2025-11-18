// ---------------------------------------------------------
// auth.js - JWT Middleware for Officer Routes
// ---------------------------------------------------------

import jwt from "jsonwebtoken";
import Officer from "../models/officer.js";
import dotenv from "dotenv";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token)
      return res.status(401).json({ success: false, message: "No token provided" });

    const decoded = jwt.verify(token, JWT_SECRET);

    const officer = await Officer.findById(decoded.id).select("-password");
    if (!officer)
      return res.status(401).json({ success: false, message: "Invalid token" });

    req.user = officer;
    next();

  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ success: false, message: "Unauthorized" });
  }
};

export default authMiddleware;
