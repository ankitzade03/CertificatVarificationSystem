
import express from 'express';
import { adminOnly } from '../middleware/authmiddelware.js';
import {deleteAllTemplates, deleteTemplate, getAllTemplates, uploadTemplate } from '../controllers/templateController.js';
import upload from '../middleware/upload.js';
import { protect } from '../controllers/authController.js';
import { getAllCertificates } from './CertificateRoute.js';
import { getDashboardStats, getFailedRecords, getRecentCertificates, getWeeklyChart } from '../controllers/certificateController.js';

const router = express.Router();

router.post('/upload_templete',protect,adminOnly,upload.single('template'),uploadTemplate);

router.get(
  '/certificates',
  protect,
  adminOnly,
  getAllCertificates
);

router.get(
  '/alltempletes',
  protect,
  adminOnly,
  getAllTemplates
);

router.delete('/delete-all', protect, deleteAllTemplates);


router.delete("/delete/:id", protect,adminOnly, deleteTemplate);


router.get("/stats", getDashboardStats);
router.get("/recent", getRecentCertificates);
router.get("/chart", getWeeklyChart);
router.get("/failed", getFailedRecords);





export default router;
