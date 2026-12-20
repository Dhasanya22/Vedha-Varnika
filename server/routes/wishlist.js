import express from "express";
import { Wishlist } from "../models/Wishlist.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import { getCatalogProduct } from "../services/productService.js";

const router = express.Router();

router.use(requireAuth);

async function getOrCreateWishlist(userId) {
  let doc = await Wishlist.findOne({ user: userId });
  if (!doc) {
    doc = await Wishlist.create({ user: userId, items: [] });
  }
  return doc;
}

function serializeWishlist(doc) {
  return (doc?.items || []).map((item) => ({
    productId: item.productId,
    size: item.size || "",
    color: item.color || "",
    addedAt: item.addedAt
  }));
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const wishlist = await getOrCreateWishlist(req.user._id);
    res.json({ items: serializeWishlist(wishlist) });
  })
);

router.post(
  "/toggle",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.body?.productId);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    const size = String(req.body?.size || "").trim();
    const color = String(req.body?.color || "").trim();
    const forceAdd = Boolean(req.body?.forceAdd);

    if (size && !product.sizes.includes(size)) {
      throw createHttpError(400, "Selected size is not valid for this item.", "INVALID_SIZE");
    }
    if (color && !product.colors.includes(color)) {
      throw createHttpError(400, "Selected colour is not valid for this item.", "INVALID_COLOR");
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    const existingIndex = wishlist.items.findIndex(
      (item) => item.productId === product.id && (item.size || "") === size
    );

    let added = true;
    if (existingIndex >= 0) {
      if (!forceAdd) {
        wishlist.items.splice(existingIndex, 1);
        added = false;
      }
    } else {
      wishlist.items.push({
        productId: product.id,
        size,
        color: color || product.color || product.colors[0] || ""
      });
    }

    await wishlist.save();
    res.json({
      added,
      items: serializeWishlist(wishlist)
    });
  })
);

router.delete(
  "/:productId",
  asyncHandler(async (req, res) => {
    const productId = String(req.params.productId || "").trim();
    const hasSizeFilter =
      req.query?.size !== undefined || req.body?.size !== undefined;
    const size = String(req.query?.size ?? req.body?.size ?? "").trim();

    const wishlist = await getOrCreateWishlist(req.user._id);
    wishlist.items = wishlist.items.filter((item) => {
      if (item.productId !== productId) return true;
      if (hasSizeFilter) return (item.size || "") !== size;
      return false;
    });
    await wishlist.save();
    res.json({ items: serializeWishlist(wishlist) });
  })
);

export default router;
