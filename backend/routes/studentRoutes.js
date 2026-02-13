import express from 'express';
import { protect } from '../controllers/authController.js';
import { adminOnly, studentOnly } from '../middleware/authmiddelware.js';
import { downloadCertificateById, downloadStudentCertificate, getAllStudents, getMyCertificate, uploadStudentsExcel, viewStudentCertificate } from '../controllers/studentController.js';
import uploadExcel from '../uploads/uploadExcel.js';


const router = express.Router();

router.post(
  '/upload',
  protect,
  adminOnly,
  uploadExcel.single('file'),
  uploadStudentsExcel
);

router.get('/gelallstudents', protect, getAllStudents);

router.get("/download/:certificateId", protect,downloadCertificateById);

router.get("/my-certificate", protect, getMyCertificate);

router.get(
  "/certificate/view/:certificateId",
  protect,
  studentOnly,
  viewStudentCertificate
);

router.get(
  "/certificate/download/:certificateId",
  protect,
  studentOnly,
  downloadStudentCertificate
);

export default router;
