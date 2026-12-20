import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(ROOT_DIR, ".env") });

const nodeEnv = process.env.NODE_ENV || "development";
let jwtSecret = process.env.JWT_SECRET || "";

if (!jwtSecret || jwtSecret.startsWith("replace_with_")) {
  if (nodeEnv === "production") {
    throw new Error("FATAL: JWT_SECRET environment variable must be set in production.");
  }
  // Ephemeral random secret for local development only when .env is not configured yet.
  jwtSecret = crypto.randomBytes(32).toString("hex");
  console.warn("[Vedha Varnika] JWT_SECRET not set in .env; using an ephemeral development secret for this process.");
}

export const env = {
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5000",
  cookieSecure: process.env.COOKIE_SECURE === "true" || nodeEnv === "production",
  razorpayMode: (process.env.RAZORPAY_MODE || "test").trim().toLowerCase(),
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || "").trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || "").trim(),
  adminEmails: String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean),
  smtpHost: (process.env.SMTP_HOST || "").trim(),
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: (process.env.SMTP_USER || "").trim(),
  smtpPass: (process.env.SMTP_PASS || "").trim(),
  smtpFrom: (process.env.SMTP_FROM || process.env.SMTP_USER || "").trim(),
};
