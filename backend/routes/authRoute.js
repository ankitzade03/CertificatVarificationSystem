import express from 'express';
import passport from 'passport';
import { login, protect, register } from '../controllers/authController.js';
import { deleteCertificateById } from './CertificateRoute.js';
import { generateCertificatesBulkFromExcel, getAllGeneratedCertificates } from '../controllers/certificateController.js';
import uploadExcel from '../uploads/uploadExcel.js';
import { adminOnly } from '../middleware/authmiddelware.js';
import { deleteUser, getAllUsers } from '../controllers/studentController.js';



const router = express.Router();

router.post('/register', register);

router.post('/login', login);

router.post(
  "/generate/bulk",
  protect,
  uploadExcel.single("excel"),
  generateCertificatesBulkFromExcel
);


router.delete("/certificates/:id", protect, deleteCertificateById);   // delete one

router.get(
  "/certificates",
  protect,
  adminOnly,
  getAllGeneratedCertificates
);

router.get("/users", protect, adminOnly, getAllUsers);

router.delete("/users/:userId", protect, adminOnly, deleteUser);

// Redirect to Google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google callback
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.redirect(
      `${process.env.FRONTENT_URL}/oauth-success?token=${token}`
    );

  }
);

export default router;
