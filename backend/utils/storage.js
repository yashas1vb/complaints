import multer from "multer";
import path from "path";

// Ensure folder exists
import fs from "fs";
const dir = "uploads/complaint_images";
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/complaint_images");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + ext;
    cb(null, name);
  }
});

export const upload = multer({ storage });
