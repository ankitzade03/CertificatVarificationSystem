import express from 'express';
import { viewCertificatePublic } from '../controllers/studentController.js';

const router = express.Router();

router.get(
  "/verify/:certificateId",
  viewCertificatePublic
);


export default router;
