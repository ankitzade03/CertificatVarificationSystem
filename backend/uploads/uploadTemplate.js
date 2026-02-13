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

const allowedMimes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    if (!allowedMimes.includes(file.mimetype)) {
      throw new Error("Invalid template file type");
    }

    return {
      folder: "certificate_templates",
      resource_type: "auto",
      public_id: `template-${Date.now()}`,
    };
  },
});

const uploadTemplate = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
});

export default uploadTemplate;
