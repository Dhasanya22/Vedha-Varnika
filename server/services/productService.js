import mongoose from "mongoose";
import { isDbConnected } from "../config/db.js";
import { CATALOG_PRODUCTS, findCatalogProduct } from "../data/catalog.js";
import { createHttpError } from "../middleware/errorHandler.js";
import { Product } from "../models/Product.js";

const DEFAULT_FIND = mongoose.Model.find;
const DEFAULT_FIND_ONE = mongoose.Model.findOne;
const DEFAULT_COUNT_DOCS = mongoose.Model.countDocuments;
const DEFAULT_INSERT_MANY = mongoose.Model.insertMany;
const DEFAULT_FIND_ONE_AND_UPDATE = mongoose.Model.findOneAndUpdate;

let seedPromise = null;

export function isProductStoreActive() {
  if (!isDbConnected()) return false;
  if (mongoose.connection?.db) return true;
  return Product.find !== DEFAULT_FIND || Product.findOne !== DEFAULT_FIND_ONE;
}

export function serializeProduct(doc) {
  if (!doc) return null;
  const raw = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  const originalPrice = Number(raw.originalPrice ?? raw.sellingPrice ?? raw.price ?? 0);
  const sellingPrice = Number(raw.sellingPrice ?? raw.price ?? originalPrice);
  const stock = Math.max(0, Math.round(Number(raw.stock ?? 0)));
  const gallery = Array.isArray(raw.gallery) && raw.gallery.length ? raw.gallery : [raw.image].filter(Boolean);

  return {
    id: String(raw.id || "").toUpperCase(),
    name: raw.name || "",
    category: raw.category || "Kurtis",
    originalPrice,
    sellingPrice,
    price: sellingPrice,
    sizes: Array.isArray(raw.sizes) ? raw.sizes : [],
    colors: Array.isArray(raw.colors) ? raw.colors : [],
    stock,
    image: raw.image || gallery[0] || "assets/placeholder-ivory.svg",
    gallery,
    description: raw.description || "",
    details: raw.details || "",
    material: raw.material || "",
    washCare: raw.washCare || "",
    color: raw.color || (Array.isArray(raw.colors) ? raw.colors[0] || "" : ""),
    badge: raw.badge || "",
    featured: Boolean(raw.featured),
    isNew: Boolean(raw.isNew),
    bestseller: Boolean(raw.bestseller),
    isSample: Boolean(raw.isSample),
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
}

export async function ensureSeededCatalogProducts() {
  if (!isProductStoreActive()) return;
  if (!mongoose.connection?.db && (Product.countDocuments === DEFAULT_COUNT_DOCS || Product.insertMany === DEFAULT_INSERT_MANY)) return;
  if (seedPromise) {
    await seedPromise;
    return;
  }

  seedPromise = (async () => {
    try {
      const count = await Product.countDocuments({});
      if (count === 0) {
        await Product.insertMany(
          CATALOG_PRODUCTS.map((item) => ({
            ...item,
            id: String(item.id).toUpperCase(),
            isActive: true,
          })),
          { ordered: false }
        );
      }
    } catch (error) {
      if (error?.code !== 11000) {
        console.warn("[catalog] Seed check skipped:", error.message);
      }
    } finally {
      seedPromise = null;
    }
  })();

  await seedPromise;
}

export function filterCatalogItems(sourceItems, { category = "", size = "", q = "", includeInactive = false } = {}) {
  const catLower = String(category || "").trim().toLowerCase();
  const sizeUpper = String(size || "").trim().toUpperCase();
  const query = String(q || "").trim().toLowerCase();

  let items = sourceItems.map(serializeProduct).filter(Boolean);
  if (!includeInactive) {
    items = items.filter((product) => product.isActive !== false);
  }

  if (catLower && catLower !== "all") {
    items = items.filter((product) => {
      if (catLower === "best sellers" || catLower === "best-sellers") {
        return Boolean(product.bestseller);
      }
      if (catLower === "new arrivals" || catLower === "new-arrivals") {
        return Boolean(product.isNew);
      }
      return product.category.toLowerCase() === catLower;
    });
  }

  if (sizeUpper) {
    items = items.filter((product) => product.sizes.includes(sizeUpper));
  }

  if (query) {
    items = items.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.id.toLowerCase().includes(query) ||
        product.material.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  }

  return items;
}

export async function listCatalogProducts(filters = {}) {
  if (!isProductStoreActive()) {
    return filterCatalogItems(CATALOG_PRODUCTS, filters);
  }

  await ensureSeededCatalogProducts();
  const query = filters.includeInactive ? {} : { isActive: { $ne: false } };
  const docs = await Product.find(query).sort({ createdAt: 1, id: 1 });
  return filterCatalogItems(docs, filters);
}

export async function getCatalogProduct(productId, { includeInactive = false } = {}) {
  const normalized = String(productId || "").trim().toUpperCase();
  if (!normalized) return null;

  if (!isProductStoreActive()) {
    return serializeProduct(findCatalogProduct(normalized));
  }

  await ensureSeededCatalogProducts();
  const query = includeInactive
    ? { id: normalized }
    : { id: normalized, isActive: { $ne: false } };
  const doc = await Product.findOne(query);
  return serializeProduct(doc);
}

export async function reserveOrderStock(items = []) {
  const canUpdateStock =
    isProductStoreActive() &&
    (Boolean(mongoose.connection?.db) || Product.findOneAndUpdate !== DEFAULT_FIND_ONE_AND_UPDATE);

  if (!canUpdateStock) {
    for (const item of items) {
      const product = await getCatalogProduct(item.productId);
      if (!product) {
        throw createHttpError(400, "One of the items in your bag is no longer available.", "ITEM_UNAVAILABLE");
      }
      if (Number(item.quantity) > product.stock) {
        throw createHttpError(400, `Insufficient stock for ${product.name}.`, "INSUFFICIENT_STOCK");
      }
    }
    return false;
  }

  await ensureSeededCatalogProducts();
  const decremented = [];

  try {
    for (const item of items) {
      const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
      const updated = await Product.findOneAndUpdate(
        {
          id: String(item.productId || "").trim().toUpperCase(),
          isActive: { $ne: false },
          stock: { $gte: qty },
        },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updated) {
        throw createHttpError(
          400,
          `Insufficient stock for ${item.name || item.productId}. Only limited quantity remains.`,
          "INSUFFICIENT_STOCK"
        );
      }
      decremented.push({ id: updated.id, quantity: qty });
    }
    return true;
  } catch (error) {
    // Roll back partial stock decrements so inventory stays exact.
    for (const entry of decremented) {
      await Product.findOneAndUpdate(
        { id: entry.id },
        { $inc: { stock: entry.quantity } },
        { new: true }
      ).catch(() => {});
    }
    throw error;
  }
}

export async function restoreOrderStock(items = []) {
  const canUpdateStock =
    isProductStoreActive() &&
    (Boolean(mongoose.connection?.db) || Product.findOneAndUpdate !== DEFAULT_FIND_ONE_AND_UPDATE);
  if (!canUpdateStock || !Array.isArray(items) || !items.length) return false;

  for (const item of items) {
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    const productId = String(item.productId || "").trim().toUpperCase();
    if (!productId) continue;
    await Product.findOneAndUpdate(
      { id: productId },
      { $inc: { stock: qty } },
      { new: true }
    ).catch(() => {});
  }
  return true;
}
