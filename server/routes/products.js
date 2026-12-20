import express from "express";
import mongoose from "mongoose";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../data/catalog.js";
import { isDbConnected } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import { Order } from "../models/Order.js";
import { Review } from "../models/Review.js";
import { getCatalogProduct, listCatalogProducts } from "../services/productService.js";

const router = express.Router();
const DEFAULT_REVIEW_FIND = mongoose.Model.find;

function isReviewStoreActive() {
  if (!isDbConnected()) return false;
  return Boolean(mongoose.connection?.db) || Review.find !== DEFAULT_REVIEW_FIND;
}

function serializeReview(doc) {
  return {
    id: String(doc._id || ""),
    productId: doc.productId,
    authorName: doc.authorName,
    rating: Number(doc.rating || 5),
    title: doc.title || "",
    comment: doc.comment || "",
    verifiedPurchase: Boolean(doc.verifiedPurchase),
    createdAt: doc.createdAt || null,
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const items = await listCatalogProducts({
      category: req.query?.category,
      size: req.query?.size,
      q: req.query?.q,
    });

    res.json({
      products: items,
      shippingPolicy: {
        standardFee: SHIPPING_FEE,
        freeThreshold: FREE_SHIPPING_THRESHOLD,
      },
    });
  })
);

router.get(
  "/:id/reviews",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.params.id);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    if (!isReviewStoreActive()) {
      res.json({ reviews: [], averageRating: 0, count: 0 });
      return;
    }

    const docs = await Review.find({ productId: product.id }).sort({ createdAt: -1 });
    const reviews = docs.map(serializeReview);
    const totalRating = reviews.reduce((sum, item) => sum + item.rating, 0);
    const averageRating = reviews.length
      ? Math.round((totalRating / reviews.length) * 10) / 10
      : 0;

    res.json({
      reviews,
      averageRating,
      count: reviews.length,
    });
  })
);

router.post(
  "/:id/reviews",
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.params.id);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    if (!isReviewStoreActive()) {
      throw createHttpError(
        503,
        "Database is not connected yet. Customer reviews require MongoDB.",
        "DB_UNCONFIGURED"
      );
    }

    const rating = Math.round(Number(req.body?.rating));
    const title = String(req.body?.title || "").trim().slice(0, 120);
    const comment = String(req.body?.comment || "").trim().slice(0, 1200);
    const authorName =
      String(req.body?.authorName || req.user.name || req.user.email.split("@")[0])
        .trim()
        .slice(0, 80) || "Customer";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw createHttpError(400, "Please choose a rating between 1 and 5 stars.", "INVALID_RATING");
    }
    if (!comment || comment.length < 5) {
      throw createHttpError(400, "Please write at least 5 characters in your review.", "INVALID_REVIEW");
    }

    const hasOrder = await Order.findOne({
      user: req.user._id,
      status: { $ne: "Cancelled" },
      "items.productId": product.id,
    });

    const existing = await Review.findOne({
      productId: product.id,
      user: req.user._id,
    });

    let reviewDoc;
    if (existing) {
      existing.authorName = authorName;
      existing.rating = rating;
      existing.title = title;
      existing.comment = comment;
      existing.verifiedPurchase = Boolean(hasOrder || existing.verifiedPurchase);
      await existing.save();
      reviewDoc = existing;
    } else {
      reviewDoc = await Review.create({
        productId: product.id,
        user: req.user._id,
        authorName,
        rating,
        title,
        comment,
        verifiedPurchase: Boolean(hasOrder),
      });
    }

    res.status(existing ? 200 : 201).json({
      review: serializeReview(reviewDoc),
      message: existing ? "Your review has been updated." : "Thank you for sharing your review.",
    });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.params.id);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }
    res.json({ product });
  })
);

export default router;
