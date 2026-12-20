import mongoose from "mongoose";

export const ENQUIRY_STATUSES = ["New", "In Progress", "Resolved"];

const enquirySchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "New",
      index: true,
    },
    adminNote: { type: String, default: "", trim: true, maxlength: 500 },
    emailNotified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Enquiry =
  mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema);
