import Certificate from "../models/Certificate.js";
import Student from "../models/Student.js";

export const getAllCertificates = async (req, res) => {
  try {
    // Fetch all certificates with student and template details
    const certificates = await Certificate.find()
      .populate("student", "name email courseName") // only select needed fields
      .populate("template", "name fileUrl")        // template name and URL
      .sort({ createdAt: -1 });                    // latest first

    res.status(200).json({
      success: true,
      total: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

export const deleteCertificateById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1️⃣ Find certificate
    const certificate = await Certificate.findById(id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found"
      });
    }

    // 2️⃣ Reset student certificate status
    await Student.findByIdAndUpdate(certificate.student, {
      certificateIssued: false,
      certificate: null
    });

    // 3️⃣ Delete certificate from DB
    await Certificate.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Certificate deleted successfully (DB only)"
    });
  } catch (error) {
    console.error("Delete certificate error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};
