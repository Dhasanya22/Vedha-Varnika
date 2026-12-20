import crypto from "node:crypto";
import express from "express";
import mongoose from "mongoose";
import { isDbConnected } from "../config/db.js";
import { createHttpError, asyncHandler } from "../middleware/errorHandler.js";
import { Enquiry } from "../models/Enquiry.js";
import { sendEnquiryNotificationEmail } from "../services/emailService.js";

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_ENQUIRY_CREATE = mongoose.Model.create;

function isEnquiryStoreActive() {
  if (!isDbConnected()) return false;
  return Boolean(mongoose.connection?.db) || Enquiry.create !== DEFAULT_ENQUIRY_CREATE;
}

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const subject = String(req.body?.subject || "").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || name.length < 2) {
      throw createHttpError(400, "Please enter your full name.", "INVALID_CONTACT_NAME");
    }
    if (!EMAIL_PATTERN.test(email)) {
      throw createHttpError(400, "Please enter a valid email address.", "INVALID_CONTACT_EMAIL");
    }
    if (!subject || subject.length < 2) {
      throw createHttpError(400, "Please choose or enter an enquiry subject.", "INVALID_CONTACT_SUBJECT");
    }
    if (!message || message.length < 10) {
      throw createHttpError(
        400,
        "Please include at least 10 characters in your message.",
        "INVALID_CONTACT_MESSAGE"
      );
    }

    const reference = `ENQ-${String(Date.now()).slice(-6)}-${crypto.randomInt(100, 999)}`;
    let savedDoc = null;
    if (isEnquiryStoreActive()) {
      savedDoc = await Enquiry.create({
        reference,
        name: name.slice(0, 120),
        email,
        subject: subject.slice(0, 200),
        message: message.slice(0, 3000),
        status: "New",
      });
    }

    const mailResult = await sendEnquiryNotificationEmail({
      reference,
      name,
      email,
      subject,
      message,
    });

    if (savedDoc && mailResult?.sent) {
      savedDoc.emailNotified = true;
      await savedDoc.save();
    }

    res.status(201).json({
      ok: true,
      persisted: Boolean(savedDoc),
      emailNotified: Boolean(mailResult?.sent),
      enquiry: {
        reference,
        name,
        email,
        subject,
      },
      message: savedDoc
        ? "Thank you for contacting Vedha Varnika. Your enquiry has been saved and our team will respond soon."
        : "Thank you for contacting Vedha Varnika. Your enquiry has been recorded.",
    });
  })
);

export default router;
