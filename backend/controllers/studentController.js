import XLSX from 'xlsx';
import Student from '../models/Student.js';
import Certificate from '../models/Certificate.js';
import { generateCertificateHTML } from './certificateController.js';
import User from '../models/User.js';


export const uploadStudentsExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Excel file is required' });
    }

    // 1️⃣ Read Excel file
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (!rows.length) {
      return res.status(400).json({ message: 'Excel sheet is empty' });
    }

    const savedStudents = [];
    const skippedRows = [];

    // 2️⃣ Loop through rows
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      // 3️⃣ Required field validation
      if (
        !row.student_name ||
        !row.email ||
        !row.course_name ||
        !row.issue_date
      ) {
        skippedRows.push({ row: i + 1, reason: 'Missing required fields' });
        continue;
      }

      // 4️⃣ Prevent duplicate student by email
      const existingStudent = await Student.findOne({
        email: row.email.toLowerCase()
      });

      if (existingStudent) {
        skippedRows.push({ row: i + 1, reason: 'Duplicate email' });
        continue;
      }

      // 5️⃣ Create student
      const student = await Student.create({
        name: row.student_name,
        email: row.email.toLowerCase(),
        courseName: row.course_name,
        organizationName: row.organization_name || null,
        startDate: row.start_date ? new Date(row.start_date) : null,
        endDate: row.end_date ? new Date(row.end_date) : null,
        issueDate: new Date(row.issue_date),
        uploadedBy: req.user._id,
        certificateIssued: false
      });

      savedStudents.push(student);
    }

    res.status(201).json({
      message: 'Excel uploaded successfully',
      totalRows: rows.length,
      inserted: savedStudents.length,
      skipped: skippedRows.length,
      skippedRows
    });
  } catch (error) {
    console.error('Excel upload error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};



/**
 * @desc    Get all students
 * @route   GET /students
 * @access  Admin
 */
export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

export const downloadCertificateById = async (req, res) => {
  try {
    const { certificateId } = req.params;

    // 1️⃣ Find certificate
    const certificate = await Certificate.findOne({ certificateId });

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found"
      });
    }

    // 2️⃣ Block revoked certificates
    if (certificate.status === "revoked") {
      return res.status(403).json({
        message: "This certificate has been revoked"
      });
    }

    // 3️⃣ Ensure certificate URL exists
    if (!certificate.certificateUrl) {
      return res.status(404).json({
        message: "Certificate file not available"
      });
    }

    /**
     * 4️⃣ Force download from Cloudinary
     * Cloudinary supports ?fl_attachment
     */
    const downloadUrl = `${certificate.certificateUrl}?fl_attachment`;

    return res.status(200).json({
      certificateId: certificate.certificateId,
      downloadUrl
    });

  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({
      message: "Unable to download certificate"
    });
  }
};


// import Student from "../models/Student.js";
// import Certificate from "../models/Certificate.js";

export const getMyCertificate = async (req, res) => {
  try {
    // 1️⃣ Only students allowed
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    // 2️⃣ Find student using logged-in user
    const student = await Student.findOne({ user: req.user._id })
      .populate("certificate");

    if (!student) {
      return res.status(404).json({
        message: "Student record not found"
      });
    }

    // 3️⃣ Certificate existence check
    if (!student.certificate) {
      return res.status(404).json({
        message: "Certificate not issued yet"
      });
    }

    const certificate = student.certificate;

    // 4️⃣ Revocation protection
    if (certificate.status === "revoked") {
      return res.status(403).json({
        message: "Certificate revoked"
      });
    }

    // 5️⃣ Secure Cloudinary download URL
    const downloadUrl = `${certificate.certificateUrl}?fl_attachment`;

    // 6️⃣ Return ONLY their certificate
    res.status(200).json({
      certificateId: certificate.certificateId,
      issuedAt: certificate.createdAt,
      downloadUrl
    });

  } catch (error) {
    console.error("Student certificate access error:", error);
    res.status(500).json({
      message: "Unable to fetch certificate"
    });
  }
};




export const viewCertificatePublic = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate("student")
      .populate("template");

    if (!certificate) {
      return res.status(404).send("<h2>Certificate not found</h2>");
    }

    if (certificate.status === "revoked") {
      return res.status(403).send("<h2>Certificate revoked</h2>");
    }

    const student = certificate.student;
    const template = certificate.template;

    const formatDate = (date) =>
      date ? new Date(date).toLocaleDateString("en-GB") : "";

    const dataMap = {
      student_name: student.name,
      course_name: student.courseName,
      organization_name: student.organizationName || "",
      start_date: formatDate(student.startDate),
      end_date: formatDate(student.endDate),
      issue_date: formatDate(certificate.createdAt),
      certificate_id: certificate.certificateId
    };

    const html = generateCertificateHTML(
      template,
      dataMap,
      certificate.qrCode
    );

    /* 🔒 HARD LOCK: Disable download & edits */
    res.setHeader("Content-Type", "text/html");
    res.send(`
      <html>
        <head>
          <style>
            body {
              user-select: none;
              pointer-events: none;
            }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `);

  } catch (error) {
    res.status(500).send("<h2>Verification failed</h2>");
  }
};


export const viewStudentCertificate = async (req, res) => {
  const { certificateId } = req.params;

  const certificate = await Certificate.findOne({
    certificateId
  }).populate("student", "email");

  if (!certificate) {
    return res.status(404).json({ message: "Certificate not found" });
  }

  // 🔐 Ownership check
  if (certificate.student.email !== req.user.email) {
    return res.status(403).json({ message: "Access denied" });
  }

  // Redirect to Cloudinary PDF
  return res.redirect(certificate.certificateUrl);
};



export const downloadStudentCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    // 1️⃣ Find certificate
    const certificate = await Certificate.findOne({ certificateId })
      .populate("student", "_id");

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found"
      });
    }

    // 3️⃣ Ensure certificate is valid
    if (certificate.status === "revoked") {
      return res.status(403).json({
        message: "This certificate has been revoked"
      });
    }

    // 4️⃣ Force download from Cloudinary
    const downloadUrl = certificate.certificateUrl.replace(
      "/upload/",
      "/upload/fl_attachment/"
    );

    // 5️⃣ Redirect to Cloudinary download
    return res.redirect(downloadUrl);

  } catch (error) {
    console.error("Download certificate error:", error);
    res.status(500).json({
      message: "Failed to download certificate"
    });
  }
};

/**
 * Get student statistics
 * Returns total students, students with certificates, students without certificates
 */
export const getStudentStats = async (req, res) => {
  try {
    // Total number of students
    const totalStudents = await Student.countDocuments();

    // Students with certificates issued
    const studentsWithCertificates = await Student.countDocuments({ certificateIssued: true });

    // Students without certificates
    const studentsWithoutCertificates = await Student.countDocuments({ certificateIssued: false });

    // Optionally, you can also group by courses
    const studentsByCourse = await Student.aggregate([
      {
        $group: {
          _id: "$courseName",
          total: { $sum: 1 },
          certificatesIssued: { $sum: { $cond: ["$certificateIssued", 1, 0] } },
          certificatesPending: { $sum: { $cond: ["$certificateIssued", 0, 1] } }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      totalStudents,
      studentsWithCertificates,
      studentsWithoutCertificates,
      studentsByCourse
    });
  } catch (error) {
    console.error("Error fetching student stats:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * GET USERS (ONLY STUDENT & PUBLIC – ADMIN EXCLUDED)
 * ADMIN ONLY
 */
export const getAllUsers = async (req, res) => {
  try {
    // ✅ Explicitly allow only student & public
    const users = await User.find({
      role: { $in: ["student", "public"] },
    })
      .select("-password") // 🔐 hide password
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

/**
 * DELETE USER (ADMIN ONLY)
 */
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // 🚫 Prevent deleting self
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 🚫 Extra safety: never delete admin
    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be deleted",
      });
    }

    await user.deleteOne();

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
};
