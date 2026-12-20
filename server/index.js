import path from "node:path";
import { pathToFileURL } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { connectDatabase, isDbConnected } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import wishlistRoutes from "./routes/wishlist.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import addressRoutes from "./routes/addresses.js";
import paymentRoutes from "./routes/payments.js";
import adminOrderRoutes from "./routes/adminOrders.js";
import adminCatalogRoutes from "./routes/adminCatalog.js";
import contactRoutes from "./routes/contact.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { getSmtpConfigStatus } from "./services/emailService.js";

const BLOCKED_PATH_PREFIXES = [
  "/server",
  "/node_modules",
  "/.git",
  "/.env",
  "/package.json",
  "/package-lock.json",
  "/render.yaml",
  "/deployment.md"
];

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "https://checkout.razorpay.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https://*.razorpay.com"],
          frameSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"],
          connectSrc: [
            "'self'",
            "https://api.razorpay.com",
            "https://lumberjack.razorpay.com",
            "https://checkout.razorpay.com"
          ],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"]
        }
      }
    })
  );

  if (env.clientOrigin) {
    const allowedOrigins = env.clientOrigin
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    app.use(
      cors({
        origin(origin, callback) {
          if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
          }
          callback(null, false);
        },
        credentials: true
      })
    );
  }

  app.use("/api/admin/products/upload", express.json({ limit: "6mb" }));
  app.use(express.json({ limit: "256kb" }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());

  // Prevent static file serving from exposing server code or environment files.
  app.use((req, res, next) => {
    const lowerPath = req.path.toLowerCase();
    const isBlocked = BLOCKED_PATH_PREFIXES.some(
      (prefix) => lowerPath === prefix || lowerPath.startsWith(`${prefix}/`)
    );
    if (isBlocked || lowerPath.includes("/.env")) {
      res.status(404).send("Not found");
      return;
    }
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      service: "vedha-varnika-api",
      dbConnected: isDbConnected(),
      emailConfigured: getSmtpConfigStatus().configured
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/addresses", addressRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/admin/orders", adminOrderRoutes);
  app.use("/api/admin", adminCatalogRoutes);
  app.use("/api/contact", contactRoutes);

  app.use(
    express.static(env.rootDir, {
      extensions: ["html"],
      index: "index.html"
    })
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const startServer = async () => {
    try {
      await connectDatabase(env.mongoUri);
    } catch (error) {
      console.error("[db] Initial MongoDB connection failed:", error.message);
    }

    const smtpStatus = getSmtpConfigStatus();
    if (smtpStatus.configured) {
      console.log(`[Vedha Varnika] SMTP email enabled (${smtpStatus.user}).`);
    } else {
      console.warn(
        "[Vedha Varnika] SMTP email is not configured in .env. Add real SMTP_USER and SMTP_PASS (Gmail App Password) to send emails."
      );
    }

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(
        `[server] Vedha Varnika running on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `[server] Port ${env.port} is already in use. Stop the process using port ${env.port}, or set PORT=5001 (and CLIENT_ORIGIN=http://localhost:5001) in .env and run "npm start" again.`
        );
      } else {
        console.error("[server] Failed to start:", error.message);
      }
      process.exitCode = 1;
    });
  };

  startServer();
}
