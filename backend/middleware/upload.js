import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Cloudinary config (SECURE)
cloudinary.config({
  cloud_name:"dkhxqvhlt",
  api_key:"854423399139621",
  api_secret:"mWmOvPzGriioClCHoc-_RdzMph4",
});

// Allowed file types
const allowedMimes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

// Storage engine
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    if (!allowedMimes.includes(file.mimetype)) {
      throw new Error("Invalid file type");
    }

    return {
      folder: "certificate_templates",
      resource_type: "auto",
      public_id: `template-${Date.now()}`,
    };
  },
});

// Multer instance
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

export default upload;
