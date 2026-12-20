import express from "express";
import { Cart } from "../models/Cart.js";
import { Wishlist } from "../models/Wishlist.js";
import { calculateShipping } from "../data/catalog.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import { getCatalogProduct, listCatalogProducts } from "../services/productService.js";

const router = express.Router();

router.use(requireAuth);

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

function resolveVariant(product, requestedSize, requestedColor) {
  const size = String(requestedSize || product.sizes[0] || "").trim();
  const color = String(requestedColor || product.color || product.colors[0] || "").trim();

  if (!product.sizes.includes(size)) {
    throw createHttpError(400, "Selected size is unavailable for this item.", "INVALID_SIZE");
  }
  if (color && product.colors.length && !product.colors.includes(color)) {
    throw createHttpError(400, "Selected colour is unavailable for this item.", "INVALID_COLOR");
  }
  return { size, color };
}

async function serializeCart(cart) {
  const catalogList = await listCatalogProducts({ includeInactive: true });
  const catalogMap = new Map(catalogList.map((entry) => [entry.id, entry]));
  const items = [];
  let subtotal = 0;

  for (const item of cart?.items || []) {
    const product = catalogMap.get(String(item.productId || "").toUpperCase());
    if (!product || product.isActive === false || product.stock < 1) continue;
    const quantity = Math.max(1, Math.min(product.stock, Number(item.quantity) || 1));
    subtotal += product.sellingPrice * quantity;
    items.push({
      productId: product.id,
      size: item.size,
      color: item.color || "",
      quantity
    });
  }

  const shipping = calculateShipping(subtotal, items.length > 0);
  return {
    items,
    summary: {
      subtotal,
      shipping,
      total: subtotal + shipping,
      itemCount: items.reduce((sum, entry) => sum + entry.quantity, 0)
    }
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.user._id);
    res.json(await serializeCart(cart));
  })
);

router.post(
  "/items",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.body?.productId);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }
    if (product.stock < 1) {
      throw createHttpError(400, "This item is currently out of stock.", "OUT_OF_STOCK");
    }

    const { size, color } = resolveVariant(product, req.body?.size, req.body?.color);
    const requestedQty = Math.max(1, Math.round(Number(req.body?.quantity ?? req.body?.qty ?? 1) || 1));
    if (requestedQty > product.stock) {
      throw createHttpError(
        400,
        `Only ${product.stock} unit(s) available for this item.`,
        "INSUFFICIENT_STOCK"
      );
    }
    const qtyToAdd = requestedQty;

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find(
      (item) =>
        item.productId === product.id &&
        item.size === size &&
        (item.color || "") === color
    );

    if (existing) {
      const nextQty = existing.quantity + qtyToAdd;
      if (nextQty > product.stock) {
        throw createHttpError(
          400,
          `Only ${product.stock} unit(s) available for this item.`,
          "INSUFFICIENT_STOCK"
        );
      }
      existing.quantity = nextQty;
    } else {
      cart.items.push({
        productId: product.id,
        size,
        color,
        quantity: qtyToAdd
      });
    }

    await cart.save();
    res.json(await serializeCart(cart));
  })
);

router.patch(
  "/items",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.body?.productId);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }

    const currentSize = String(req.body?.size || "").trim();
    const currentColor = String(req.body?.color || "").trim();

    const cart = await getOrCreateCart(req.user._id);
    const index = cart.items.findIndex(
      (item) =>
        item.productId === product.id &&
        item.size === currentSize &&
        (item.color || "") === currentColor
    );

    if (index < 0) {
      throw createHttpError(404, "Cart item not found.", "CART_ITEM_NOT_FOUND");
    }

    if (req.body?.nextSize || req.body?.nextColor) {
      const nextVariant = resolveVariant(
        product,
        req.body?.nextSize || currentSize,
        req.body?.nextColor || currentColor
      );

      const duplicate = cart.items.find(
        (item, itemIndex) =>
          itemIndex !== index &&
          item.productId === product.id &&
          item.size === nextVariant.size &&
          (item.color || "") === nextVariant.color
      );

      if (duplicate) {
        duplicate.quantity = Math.min(
          product.stock,
          duplicate.quantity + cart.items[index].quantity
        );
        cart.items.splice(index, 1);
      } else {
        cart.items[index].size = nextVariant.size;
        cart.items[index].color = nextVariant.color;
      }

      await cart.save();
      res.json(await serializeCart(cart));
      return;
    }

    const rawDelta = req.body?.delta;
    const rawQty = req.body?.quantity ?? req.body?.qty;
    const nextQty =
      rawDelta !== undefined
        ? cart.items[index].quantity + Number(rawDelta)
        : Number(rawQty);

    if (!Number.isFinite(nextQty)) {
      throw createHttpError(400, "Invalid quantity.", "INVALID_QUANTITY");
    }

    if (nextQty <= 0) {
      cart.items.splice(index, 1);
    } else {
      const rounded = Math.round(nextQty);
      if (rounded > product.stock) {
        throw createHttpError(
          400,
          `Only ${product.stock} unit(s) available for this item.`,
          "INSUFFICIENT_STOCK"
        );
      }
      cart.items[index].quantity = rounded;
    }

    await cart.save();
    res.json(await serializeCart(cart));
  })
);

router.delete(
  "/items",
  asyncHandler(async (req, res) => {
    const productId = String(req.body?.productId || req.query?.productId || "").trim();
    const size = String(req.body?.size || req.query?.size || "").trim();
    const hasColor = req.body?.color !== undefined || req.query?.color !== undefined;
    const color = String(req.body?.color ?? req.query?.color ?? "").trim();

    if (!productId || !size) {
      throw createHttpError(400, "Product ID and size are required.", "MISSING_PARAMS");
    }

    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter(
      (item) =>
        !(
          item.productId === productId &&
          item.size === size &&
          (!hasColor || (item.color || "") === color)
        )
    );

    await cart.save();
    res.json(await serializeCart(cart));
  })
);

router.post(
  "/move-from-wishlist",
  asyncHandler(async (req, res) => {
    const product = await getCatalogProduct(req.body?.productId);
    if (!product) {
      throw createHttpError(404, "Product not found.", "PRODUCT_NOT_FOUND");
    }
    if (product.stock < 1) {
      throw createHttpError(400, "This item is currently out of stock.", "OUT_OF_STOCK");
    }

    const { size, color } = resolveVariant(product, req.body?.size, req.body?.color);
    const savedSize = String(req.body?.savedSize || "").trim();

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find(
      (item) =>
        item.productId === product.id &&
        item.size === size &&
        (item.color || "") === color
    );

    if (existing) {
      if (existing.quantity + 1 > product.stock) {
        throw createHttpError(
          400,
          `Only ${product.stock} unit(s) available for this item.`,
          "INSUFFICIENT_STOCK"
        );
      }
      existing.quantity += 1;
    } else {
      cart.items.push({
        productId: product.id,
        size,
        color,
        quantity: 1
      });
    }
    await cart.save();

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.items = wishlist.items.filter(
        (item) => !(item.productId === product.id && (item.size || "") === savedSize)
      );
      await wishlist.save();
    }

    res.json({
      ...(await serializeCart(cart)),
      wishlistItems: (wishlist?.items || []).map((item) => ({
        productId: item.productId,
        size: item.size || "",
        color: item.color || "",
        addedAt: item.addedAt
      }))
    });
  })
);

export default router;
