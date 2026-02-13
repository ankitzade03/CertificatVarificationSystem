
import mongoose from "mongoose";

const templateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true
    },

    fileUrl: {
      type: String,
      required: true // Cloudinary URL
    },

     fields: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    fileType: {
      type: String,
      enum: ["pdf", "html", "image"],
      required: true
    },

    placeholders: {
      type: [String],
      default: []
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    isActive: {
      type: Boolean,
      default: true
    },

    previewImage: {
      type: String
    }
  },
  { timestamps: true }
);

export default mongoose.model("Template", templateSchema);
