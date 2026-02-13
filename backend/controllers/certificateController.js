
import XLSX from "xlsx";
import Certificate from "../models/Certificate.js";
import Student from "../models/Student.js";
import Template from "../models/Template.js";
import QRCode from "qrcode";
import { v4 as uuidv4 } from "uuid";
import puppeteer from "puppeteer";
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import { sendCertificateEmail } from "../middleware/util/sendCertificateEmail.js";



cloudinary.config({
  cloud_name: "dkhxqvhlt",
  api_key: "854423399139621",
  api_secret: "mWmOvPzGriioClCHoc-_RdzMph4",
});

const uploadPDFToCloudinary = (buffer, certificateId) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "generated_certificates",
        public_id: certificateId,
        resource_type: "raw",
        type: "upload",
        access_mode: "public",
        format: "pdf"
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

export const generateCertificateHTML = (template, data, qrCode) => {
  if (!template.fields) throw new Error("Template fields missing");

  const WIDTH = 1123;
  const HEIGHT = 794;

  let fieldsHTML = "";

  for (const key in template.fields) {
    if (key === "qr_code") continue;

    const field = template.fields[key];
    if (field?.x === undefined || field?.y === undefined) continue;

    fieldsHTML += `
      <div style="
        position:absolute;
        left:${field.x}px;
        top:${field.y}px;
        font-size:${field.fontSize || 22}px;
        font-family:Georgia, serif;
        line-height:1;
        white-space:nowrap;
      ">
        ${data[key] || ""}
      </div>
    `;
  }

  const qr = template.fields.qr_code;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: ${WIDTH}px;
      height: ${HEIGHT}px;
      overflow: hidden;
    }
  </style>
</head>

<body>
  <div style="
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    background: url('${template.fileUrl}') no-repeat;
    background-size: 100% 100%;
  ">

    ${fieldsHTML}

    ${
      qr && qrCode
        ? `<img
            src="${qrCode}"
            style="
              position:absolute;
              left:${qr.x}px;
              top:${qr.y}px;
              width:${qr.size || 120}px;
              height:${qr.size || 120}px;
              z-index:10;
              display:block;
            "
          />`
        : ""
    }

  </div>
</body>
</html>
`;
};

/* 🔹 Generate Certificate HTML */

export const generateCertificatesBulkFromExcel = async (req, res) => {
  try {
    const { templateId } = req.body;

    if (!req.file?.buffer) {
      return res.status(400).json({ message: "Excel file required" });
    }

    const template = await Template.findById(templateId);
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (!rows.length) {
      return res.status(400).json({ message: "Excel sheet is empty" });
    }

    const browser = await puppeteer.launch({ headless: "new" });

    const generatedCertificates = [];
    const failedStudents = [];

    const formatDate = (date) =>
      date ? new Date(date).toLocaleDateString("en-GB") : "";

    for (const row of rows) {
      try {
        if (!row.email || !row.student_name) {
          throw new Error("Required columns missing (email, student_name)");
        }

        /* 1️⃣ Find or Create Student (EMAIL NOT UNIQUE FOR CERTIFICATES) */
        let student = await Student.findOne({ email: row.email });

        if (!student) {
          student = await Student.create({
            name: row.student_name,
            email: row.email,
            uploadedBy: req.user._id
          });
        }

        /* 2️⃣ DUPLICATE CHECK (student + template) */
        const alreadyGenerated = await Certificate.findOne({
          student: student._id,
          template: template._id
        });

        if (alreadyGenerated) {
          throw new Error("Certificate already generated for this template");
        }

        /* 3️⃣ Generate Certificate */
        const certificateId = `CERT-${uuidv4().slice(0, 8).toUpperCase()}`;
        // const verificationUrl = `${process.env.FRONTEND_URL}/verify/${certificateId}`;
        const verificationUrl = `${process.env.BACKEND_URL}/verify/${certificateId}`;
        const qrCode = await QRCode.toDataURL(verificationUrl);

        const dataMap = {
          student_name: student.name,
          course_name: row.course_name || template.name,
          start_date: formatDate(row.start_date),
          end_date: formatDate(row.end_date),
          issue_date: formatDate(new Date()),
          certificate_id: certificateId
        };

        const html = generateCertificateHTML(template, dataMap, qrCode);

        const page = await browser.newPage();

        await page.setContent(html, { waitUntil: "networkidle0" });

        // Important for background images
        await page.emulateMediaType("screen");

        const pdfBuffer = await page.pdf({
          width: "1123px",
          height: "794px",
          printBackground: true,
          margin: {
            top: "0px",
            right: "0px",
            bottom: "0px",
            left: "0px"
          },
          pageRanges: "1"
        });

        await page.close();

        const uploadResult = await uploadPDFToCloudinary(
          pdfBuffer,
          certificateId
        );

        /* 4️⃣ Save Certificate */
        await Certificate.create({
          certificateId,
          student: student._id,
          template: template._id,
          courseName: dataMap.course_name,
          issueDate: new Date(),
          certificateUrl: uploadResult.secure_url,
          qrCode,
          verificationUrl,
          generatedBy: req.user._id
        });

        await sendCertificateEmail({
          to: row.email,
          studentName: student.name,
          certificateId,
          verificationUrl
        });

        generatedCertificates.push({
          email: row.email,
          certificateId,
          template: template.name
        });

      } catch (err) {
        failedStudents.push({
          email: row.email || "unknown",
          error: err.message
        });
      }
    }

    await browser.close();

    res.status(201).json({
      message: "Bulk certificate generation completed",
      total: rows.length,
      success: generatedCertificates.length,
      failed: failedStudents.length,
      generatedCertificates,
      failedStudents
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Certificate generation failed",
      error: error.message
    });
  }
};


export const getAllGeneratedCertificates = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      templateId,
      status
    } = req.query;

    /* ---------- Pagination ---------- */
    const skip = (Number(page) - 1) * Number(limit);

    /* ---------- Student Search ---------- */
    let studentFilter = {};

    if (search) {
      studentFilter = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { courseName: { $regex: search, $options: "i" } }
        ]
      };
    }

    const students = await Student.find(studentFilter).select("_id");
    const studentIds = students.map(s => s._id);

    /* ---------- Certificate Filter ---------- */
    const certificateFilter = {
      ...(studentIds.length && { student: { $in: studentIds } }),
      ...(templateId && { template: templateId }),
      ...(status && { status })
    };

    /* ---------- Query ---------- */
    const certificates = await Certificate.find(certificateFilter)
      .populate("student", "name email courseName")
      .populate("template", "name fileUrl")
      .populate("generatedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Certificate.countDocuments(certificateFilter);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      certificates
    });
  } catch (error) {
    console.error("Get certificates error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch certificates"
    });
  }
};

/* ---------- DASHBOARD STATS ---------- */
export const getDashboardStats = async (req, res) => {
  try {
    const totalCertificates = await Certificate.countDocuments();
    const totalTemplates = await Template.countDocuments();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaysCertificates = await Certificate.countDocuments({
      createdAt: { $gte: today },
    });

    const failedRecords = await Certificate.countDocuments({
      status: "failed",
    });

    res.json({
      totalCertificates,
      todaysCertificates,
      totalTemplates,
      failedRecords,
    });
  } catch (err) {
    res.status(500).json({ message: "Dashboard stats failed" });
  }
};

/* ---------- WEEKLY CHART ---------- */
export const getWeeklyChart = async (req, res) => {
  try {
    const data = await Certificate.aggregate([
      {
        $group: {
          _id: { $dayOfWeek: "$createdAt" },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Chart data failed" });
  }
};

/* ---------- FAILED RECORDS ---------- */
export const getFailedRecords = async (req, res) => {
  try {
    const failed = await Certificate.find({ status: "failed" })
      .select("studentEmail errorMessage")
      .limit(5);

    res.json(failed);
  } catch (err) {
    res.status(500).json({ message: "Failed records failed" });
  }
};

export const getRecentCertificates = async (req, res) => {
  try {
    const recent = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("studentName studentEmail status createdAt templateName");

    res.json(recent);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch recent certificates" });
  }
};
