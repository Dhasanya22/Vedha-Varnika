import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import express from "express";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import { ENQUIRY_STATUSES, Enquiry } from "../models/Enquiry.js";
import { PRODUCT_CATEGORIES, Product } from "../models/Product.js";
import {
  ensureSeededCatalogProducts,
  listCatalogProducts,
  serializeProduct,
} from "../services/productService.js";

const router = express.Router();
router.use(requireAdmin);
const DEFAULT_ENQUIRY_FIND = mongoose.Model.find;

function isEnquiryStoreActive() {
  return Boolean(mongoose.connection?.db) || Enquiry.find !== DEFAULT_ENQUIRY_FIND;
}

const UPLOAD_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function parseStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function isSafeImagePath(value) {
  if (!value) return false;
  if (value.startsWith("assets/") || value.startsWith("uploads/") || value.startsWith("/uploads/")) {
    return !value.includes("..");
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validateAndNormalizeProductInput(body, { isCreate = false } = {}) {
  const id = String(body?.id || "").trim().toUpperCase();
  const name = String(body?.name || "").trim().slice(0, 140);
  const category = String(body?.category || "").trim();
  const originalPrice = Number(body?.originalPrice ?? body?.sellingPrice ?? body?.price);
  const sellingPrice = Number(body?.sellingPrice ?? body?.price ?? originalPrice);
  const stock = Number(body?.stock);

  if (isCreate && (!id || !/^[A-Z0-9_-]{3,40}$/.test(id))) {
    throw createHttpError(
      400,
      "Product ID must be 3-40 characters using letters, numbers, hyphens, or underscores (e.g. VV-KURTI-001).",
      "INVALID_PRODUCT_ID"
    );
  }
  if (!name || name.length < 2) {
    throw createHttpError(400, "Please enter a valid product name.", "INVALID_PRODUCT_NAME");
  }
  if (!PRODUCT_CATEGORIES.includes(category)) {
    throw createHttpError(
      400,
      `Category must be one of: ${PRODUCT_CATEGORIES.join(", ")}.`,
      "INVALID_CATEGORY"
    );
  }
  if (!Number.isFinite(originalPrice) || originalPrice < 0 || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
    throw createHttpError(400, "Original and selling prices must be zero or greater.", "INVALID_PRICE");
  }
  if (sellingPrice > originalPrice) {
    throw createHttpError(400, "Selling price cannot exceed original price.", "INVALID_PRICE");
  }
  if (!Number.isFinite(stock) || stock < 0) {
    throw createHttpError(400, "Stock must be 0 or higher.", "INVALID_STOCK");
  }

  const sizes = parseStringList(body?.sizes);
  if (!sizes.length) {
    throw createHttpError(400, "Specify at least one size (e.g. S, M, L, XL).", "INVALID_SIZES");
  }

  const colors = parseStringList(body?.colors);
  const rawImage = String(body?.image || "").trim() || "assets/placeholder-ivory.svg";
  if (!isSafeImagePath(rawImage)) {
    throw createHttpError(
      400,
      "Primary image must be a relative assets/uploads path or an https:// image URL.",
      "INVALID_IMAGE"
    );
  }

  const rawGallery = parseStringList(body?.gallery);
  const gallery = (rawGallery.length ? rawGallery : [rawImage]).filter(isSafeImagePath);
  if (!gallery.length) gallery.push(rawImage);

  return {
    ...(id ? { id } : {}),
    name,
    category,
    originalPrice: Math.round(originalPrice),
    sellingPrice: Math.round(sellingPrice),
    price: Math.round(sellingPrice),
    sizes: [...new Set(sizes)],
    colors: [...new Set(colors)],
    stock: Math.round(stock),
    image: rawImage,
    gallery,
    description: String(body?.description || "").trim().slice(0, 2000),
    details: String(body?.details || "").trim().slice(0, 1000),
    material: String(body?.material || "").trim().slice(0, 300),
    washCare: String(body?.washCare || "").trim().slice(0, 500),
    color: String(body?.color || colors[0] || "").trim().slice(0, 80),
    badge: String(body?.badge || "").trim().slice(0, 40),
    featured: Boolean(body?.featured),
    isNew: Boolean(body?.isNew),
    bestseller: Boolean(body?.bestseller),
    isSample: Boolean(body?.isSample),
    isActive: body?.isActive !== false,
  };
}

router.post(
  "/products/upload",
  asyncHandler(async (req, res) => {
    const dataUrl = String(req.body?.dataUrl || "").trim();
    const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      throw createHttpError(
        400,
        "Please upload a valid JPEG, PNG, or WebP image.",
        "INVALID_IMAGE_FILE"
      );
    }

    const mime = match[1].toLowerCase();
    const ext = UPLOAD_MIME_TO_EXT[mime];
    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > 4 * 1024 * 1024) {
      throw createHttpError(
        400,
        "Image file must be non-empty and under 4 MB.",
        "IMAGE_TOO_LARGE"
      );
    }

    const dir = path.join(env.rootDir, "uploads", "products");
    await fs.mkdir(dir, { recursive: true });
    const fileName = `vv-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    await fs.writeFile(path.join(dir, fileName), buffer);

    res.status(201).json({
      url: `uploads/products/${fileName}`,
      message: "Product image uploaded successfully.",
    });
  })
);

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const products = await listCatalogProducts({ includeInactive: true });
    res.json({ products, categories: PRODUCT_CATEGORIES });
  })
);

router.post(
  "/products",
  asyncHandler(async (req, res) => {
    await ensureSeededCatalogProducts();
    const payload = validateAndNormalizeProductInput(req.body, { isCreate: true });
    const existing = await Product.findOne({ id: payload.id });
    if (existing) {
      throw createHttpError(
        409,
        `Product ID "${payload.id}" already exists.`,
        "DUPLICATE_PRODUCT_ID"
      );
    }

    const created = await Product.create(payload);
    res.status(201).json({
      product: serializeProduct(created),
      message: `Product ${created.id} created.`,
    });
  })
);

router.patch(
  "/products/:id",
  asyncHandler(async (req, res) => {
    await ensureSeededCatalogProducts();
    const targetId = String(req.params.id || "").trim().toUpperCase();
    const product = await Product.findOne({ id: targetId });
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    const normalized = validateAndNormalizeProductInput(
      { ...serializeProduct(product), ...req.body, id: targetId },
      { isCreate: false }
    );
    Object.assign(product, normalized);
    await product.save();

    res.json({
      product: serializeProduct(product),
      message: `Product ${targetId} updated.`,
    });
  })
);

router.delete(
  "/products/:id",
  asyncHandler(async (req, res) => {
    await ensureSeededCatalogProducts();
    const targetId = String(req.params.id || "").trim().toUpperCase();
    const deleted = await Product.findOneAndDelete({ id: targetId });
    if (!deleted) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    res.json({
      ok: true,
      id: targetId,
      message: `Product ${targetId} deleted.`,
    });
  })
);

router.get(
  "/enquiries",
  asyncHandler(async (req, res) => {
    if (!isEnquiryStoreActive()) {
      res.json({ enquiries: [], statuses: ENQUIRY_STATUSES });
      return;
    }
    const status = String(req.query?.status || "").trim();
    const query = status && status !== "all" ? { status } : {};
    const docs = await Enquiry.find(query).sort({ createdAt: -1 });
    res.json({
      enquiries: docs.map((doc) => ({
        id: String(doc._id),
        reference: doc.reference,
        name: doc.name,
        email: doc.email,
        subject: doc.subject,
        message: doc.message,
        status: doc.status,
        adminNote: doc.adminNote || "",
        emailNotified: Boolean(doc.emailNotified),
        createdAt: doc.createdAt,
      })),
      statuses: ENQUIRY_STATUSES,
    });
  })
);

router.patch(
  "/enquiries/:id",
  asyncHandler(async (req, res) => {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      throw createHttpError(404, "Enquiry not found.", "ENQUIRY_NOT_FOUND");
    }

    const nextStatus = String(req.body?.status || enquiry.status).trim();
    if (!ENQUIRY_STATUSES.includes(nextStatus)) {
      throw createHttpError(
        400,
        `Status must be one of: ${ENQUIRY_STATUSES.join(", ")}.`,
        "INVALID_ENQUIRY_STATUS"
      );
    }

    enquiry.status = nextStatus;
    if (req.body?.adminNote !== undefined) {
      enquiry.adminNote = String(req.body.adminNote || "").trim().slice(0, 500);
    }
    await enquiry.save();

    res.json({
      enquiry: {
        id: String(enquiry._id),
        reference: enquiry.reference,
        name: enquiry.name,
        email: enquiry.email,
        subject: enquiry.subject,
        message: enquiry.message,
        status: enquiry.status,
        adminNote: enquiry.adminNote || "",
        emailNotified: Boolean(enquiry.emailNotified),
        createdAt: enquiry.createdAt,
      },
      message: `Enquiry ${enquiry.reference} marked ${enquiry.status}.`,
    });
  })
);

export default router;
