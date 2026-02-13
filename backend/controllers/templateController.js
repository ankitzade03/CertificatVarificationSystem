import Certificate from '../models/Certificate.js';
import Template from '../models/Template.js';

/**
 * @desc    Upload new certificate template
 * @route   POST /template/upload
 * @access  Admin
//  */

export const uploadTemplate = async (req, res) => {
  try {
    // 1️⃣ File validation
    if (!req.file) {
      return res.status(400).json({
        message: "Template file is required"
      });
    }

    const { name, fields } = req.body;

    // 2️⃣ Name validation
    if (!name || name.trim() === "") {
      return res.status(400).json({
        message: "Template name is required"
      });
    }

    // 3️⃣ Check duplicate template name
    const existingTemplate = await Template.findOne({ name });
    if (existingTemplate) {
      return res.status(409).json({
        message: "Template name already exists. Please use a different name."
      });
    }

    // 4️⃣ Parse fields JSON safely
    let parsedFields = {};
    if (fields) {
      try {
        parsedFields = JSON.parse(fields);
      } catch (err) {
        return res.status(400).json({
          message: "Invalid fields JSON format"
        });
      }
    }

    // 5️⃣ Create template
    const template = await Template.create({
      name,
      fileUrl: req.file.path || req.file.secure_url, // ✅ Cloudinary URL
      fileType: req.file.mimetype.includes("pdf") ? "pdf" : "image",
      fields: parsedFields,
      createdBy: req.user._id
    });

    // 6️⃣ Success response
    return res.status(201).json({
      message: "Template uploaded successfully",
      template
    });

  } catch (error) {
    console.error("Upload Template Error:", error);

    return res.status(500).json({
      message: "Template upload failed",
      error: error.message
    });
  }
};

export const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate({
        path: 'student',
        select: 'name email courseName issueDate'
      })
      .populate({
        path: 'template',
        select: 'name fileType'
      })
      .populate({
        path: 'generatedBy',
        select: 'name email'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: certificates.length,
      certificates
    });
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get all certificate templates
 * @route   GET /templates
 * @access  Admin
 */
export const getAllTemplates = async (req, res) => {
  try {
    const templates = await Template.find()
      .populate({
        path: 'createdBy',
        select: 'name email'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: templates.length,
      templates
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteAllTemplates = async (req, res) => {
  try {
    // 🔐 Admin protection
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Admin only.'
      });
    }

    const result = await Template.deleteMany({});

    res.status(200).json({
      message: 'All templates deleted successfully',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    console.error('Delete all templates error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};



export const deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    // 1️⃣ Find template
    const template = await Template.findById(id);
    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    // 2️⃣ Delete file from Cloudinary (if exists)
    if (template.publicId) {
      await cloudinary.uploader.destroy(template.publicId);
    }

    // 3️⃣ Delete from database
    await template.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Template deleted successfully",
    });
  } catch (error) {
    console.error("Delete Template Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting template",
    });
  }
};
