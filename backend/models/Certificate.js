
// models/Certificate.js
import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true
    },

    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Template",
      required: true,
      index: true
    },

    courseName: {
      type: String,
      required: true
    },

    issueDate: {
      type: Date,
      default: Date.now
    },

    startDate: {
      type: Date
    },

    endDate: {
      type: Date
    },

    organizationName: {
      type: String
    },

    certificateUrl: {
      type: String,
      required: true
    },

    qrCode: {
      type: String
    },

    verificationUrl: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["valid", "revoked"],
      default: "valid"
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    emailSent: {
      type: Boolean,
      default: false
    },

    revokedAt: Date,

    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    batchId: {
      type: String // Excel upload batch identifier
    }
  },
  { timestamps: true }
);

/* 🔐 Prevent duplicate certificate for same student + same template */
certificateSchema.index(
  { student: 1, template: 1 },
  { unique: true }
);

export default mongoose.model("Certificate", certificateSchema);
