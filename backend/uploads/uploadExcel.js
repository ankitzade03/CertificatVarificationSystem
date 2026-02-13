
import multer from "multer";
import path from "path";

/* ✅ Use MEMORY storage (no local files) */
const storage = multer.memoryStorage();

/* ✅ File filter */
const fileFilter = (req, file, cb) => {
  const allowedExt = [".xlsx", ".xls", ".csv"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExt.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid Excel file type. Only xlsx, xls, csv allowed"), false);
  }
};

/* ✅ Multer instance */
const uploadExcel = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

export default uploadExcel;
