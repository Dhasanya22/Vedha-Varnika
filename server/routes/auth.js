import crypto from "node:crypto";
import express from "express";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { isDbConnected } from "../config/db.js";
import { User } from "../models/User.js";
import {
  clearAuthCookie,
  optionalAuth,
  requireAuth,
  requireDb,
  sanitizeUser,
  setAuthCookie,
  signAuthToken
} from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import {
  getSmtpConfigStatus,
  sendPasswordResetEmail,
  sendRegistrationEmail
} from "../services/emailService.js";

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_SALT_ROUNDS = 12;

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function validateCredentials(email, password) {
  if (!EMAIL_PATTERN.test(email)) {
    throw createHttpError(400, "Please enter a valid email address.", "INVALID_EMAIL");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw createHttpError(
      400,
      "Password must be at least 8 characters long.",
      "INVALID_PASSWORD"
    );
  }
}

router.post(
  "/register",
  requireDb,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");
    const name = String(req.body?.name || "").trim();

    validateCredentials(email, password);

    const existing = await User.findOne({ email });
    if (existing) {
      throw createHttpError(
        409,
        "An account with this email address already exists. Please login instead.",
        "EMAIL_EXISTS"
      );
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const role = env.adminEmails.includes(email) ? "admin" : "customer";
    const user = await User.create({
      email,
      passwordHash,
      name,
      role
    });

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    const mailResult = await sendRegistrationEmail(user);

    res.status(201).json({
      user: sanitizeUser(user),
      emailSent: Boolean(mailResult?.sent),
      message: mailResult?.sent
        ? "Account created successfully. A confirmation email has been sent."
        : "Account created successfully."
    });
  })
);

router.post(
  "/login",
  requireDb,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");

    if (!EMAIL_PATTERN.test(email) || !password) {
      throw createHttpError(
        400,
        "Please enter both your email address and password.",
        "INVALID_CREDENTIALS"
      );
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      throw createHttpError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw createHttpError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }

    if (env.adminEmails.includes(user.email) && user.role !== "admin") {
      user.role = "admin";
      await user.save();
    }

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.json({
      user: sanitizeUser(user),
      message: "Signed in successfully."
    });
  })
);

router.post("/logout", (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true, message: "Signed out." });
});

router.get("/me", optionalAuth, (req, res) => {
  res.json({
    authenticated: Boolean(req.user),
    dbConnected: isDbConnected(),
    user: sanitizeUser(req.user)
  });
});

router.patch(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const name = req.body?.name;
    const phone = req.body?.phone;

    if (typeof name === "string") {
      req.user.name = name.trim().slice(0, 120);
    }
    if (typeof phone === "string") {
      req.user.phone = phone.trim().slice(0, 20);
    }

    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  })
);

router.post(
  "/forgot-password",
  requireDb,
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!EMAIL_PATTERN.test(email)) {
      throw createHttpError(400, "Please enter a valid email address.", "INVALID_EMAIL");
    }

    const smtpStatus = getSmtpConfigStatus();
    if (!smtpStatus.configured) {
      res.status(200).json({
        emailConfigured: false,
        message:
          "Password reset emails are not enabled yet because SMTP credentials are not configured in .env. Please add SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail App Password) and restart the server."
      });
      return;
    }

    const user = await User.findOne({ email });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      user.resetPasswordTokenHash = tokenHash;
      user.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const origin = (env.clientOrigin || "http://localhost:5000").split(",")[0].trim();
      const resetUrl = `${origin}/account.html?resetToken=${encodeURIComponent(rawToken)}`;
      const mailResult = await sendPasswordResetEmail(user, resetUrl);
      if (!mailResult?.sent) {
        const rawReason = String(mailResult?.reason || "");
        const friendlyReason =
          rawReason.includes("535") || /username and password not accepted|invalid login/i.test(rawReason)
            ? "Gmail rejected SMTP_USER or SMTP_PASS. Use your full Gmail address for SMTP_USER and a 16-character Gmail App Password (without spaces) for SMTP_PASS."
            : rawReason || "Please verify SMTP_USER and SMTP_PASS (Gmail App Password) in .env.";
        throw createHttpError(
          502,
          `Unable to send reset email: ${friendlyReason}`,
          "EMAIL_DELIVERY_FAILED"
        );
      }
    }

    res.status(200).json({
      emailConfigured: true,
      message:
        "If an account exists for that email address, a password reset link has been sent."
    });
  })
);

router.post(
  "/reset-password",
  requireDb,
  asyncHandler(async (req, res) => {
    const rawToken = String(req.body?.token || "").trim();
    const newPassword = String(req.body?.password || "");

    if (!rawToken || rawToken.length < 16) {
      throw createHttpError(
        400,
        "Invalid or missing password reset token.",
        "INVALID_RESET_TOKEN"
      );
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      throw createHttpError(
        400,
        "Password must be at least 8 characters long.",
        "INVALID_PASSWORD"
      );
    }

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash
    }).select("+resetPasswordTokenHash +resetPasswordExpiresAt +passwordHash");

    if (
      !user ||
      !user.resetPasswordExpiresAt ||
      user.resetPasswordExpiresAt.getTime() <= Date.now()
    ) {
      throw createHttpError(
        400,
        "This password reset link is invalid or has expired. Please request a new reset email.",
        "INVALID_RESET_TOKEN"
      );
    }

    user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    user.resetPasswordTokenHash = "";
    user.resetPasswordExpiresAt = null;
    await user.save();

    const authToken = signAuthToken(user);
    setAuthCookie(res, authToken);

    res.json({
      user: sanitizeUser(user),
      message: "Your password has been updated and you are signed in."
    });
  })
);

export default router;
