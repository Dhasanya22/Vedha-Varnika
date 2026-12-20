import crypto from "node:crypto";
import { Cart } from "../models/Cart.js";
import { calculateShipping, findCatalogProduct } from "../data/catalog.js";
import { createHttpError } from "../middleware/errorHandler.js";
import { getCatalogProduct } from "./productService.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;
const PIN_PATTERN = /^\d{6}$/;

export function generateOrderNumber() {
  const randomSuffix = crypto.randomInt(1000, 9999);
  const timestamp = String(Date.now()).slice(-6);
  return `VV-${timestamp}-${randomSuffix}`;
}

export const CANCELLABLE_STATUSES = new Set([
  "Pending",
  "Confirmed",
  "Order Placed",
  "Order Confirmed"
]);

export function canCancelOrder(order) {
  return Boolean(order && CANCELLABLE_STATUSES.has(order.status));
}

export function serializeOrder(order) {
  const items = (order.items || []).map((item) => {
    const plain = typeof item?.toObject === "function" ? item.toObject() : { ...item };
    if (!plain.image) {
      plain.image = findCatalogProduct(plain.productId)?.image || "assets/placeholder-ivory.svg";
    }
    return plain;
  });

  return {
    id: order.orderNumber,
    orderNumber: order.orderNumber,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    customer: order.customer,
    items,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: order.status,
    statusHistory: order.statusHistory || [],
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    razorpayOrderId: order.razorpayOrderId || "",
    razorpayPaymentId: order.razorpayPaymentId || "",
    paymentVerifiedAt: order.paymentVerifiedAt || null,
    paymentFailureReason: order.paymentFailureReason || "",
    cancelledAt: order.cancelledAt || null,
    cancellationReason: order.cancellationReason || "",
    canCancel: canCancelOrder(order),
    trackingCode: order.trackingCode || "",
    courier: order.courier || "",
    trackingUrl: order.trackingUrl || ""
  };
}

export function validateCustomer(raw, expectedUserEmail = "") {
  const name = String(raw?.name || "").trim();
  const email = String(raw?.email || "").trim().toLowerCase();
  const phone = String(raw?.phone || "").trim();
  const houseBuilding = String(raw?.houseBuilding || "").trim();
  const street = String(raw?.street || "").trim();
  const city = String(raw?.city || "").trim();
  const district = String(raw?.district || "").trim();
  const state = String(raw?.state || "").trim();
  const rawAddress = String(raw?.address || "").trim();
  const pincode = String(raw?.pincode || "").trim();

  if (!name || name.length < 2) {
    throw createHttpError(400, "Please enter the customer's full name.", "INVALID_CUSTOMER");
  }
  if (!EMAIL_PATTERN.test(email)) {
    throw createHttpError(400, "Please enter a valid email address.", "INVALID_CUSTOMER");
  }
  if (expectedUserEmail && email !== expectedUserEmail) {
    throw createHttpError(
      400,
      "Use the email from your logged-in customer account for this checkout.",
      "EMAIL_MISMATCH"
    );
  }
  if (!PHONE_PATTERN.test(phone)) {
    throw createHttpError(400, "Please enter a valid 10-digit phone number.", "INVALID_CUSTOMER");
  }
  if (!houseBuilding || !street) {
    throw createHttpError(
      400,
      "Please enter House / Building and Street details.",
      "INVALID_CUSTOMER"
    );
  }
  if (!city || !district || !state) {
    throw createHttpError(
      400,
      "Please enter City, District, and State.",
      "INVALID_CUSTOMER"
    );
  }
  if (!PIN_PATTERN.test(pincode)) {
    throw createHttpError(400, "Please enter a valid 6-digit PIN code.", "INVALID_CUSTOMER");
  }

  const address =
    rawAddress || `${houseBuilding}, ${street}, ${city}, ${district}, ${state} - ${pincode}`;

  return {
    name,
    email,
    phone,
    houseBuilding,
    street,
    city,
    district,
    state,
    address,
    pincode
  };
}

export async function buildCartOrderSnapshot(userId) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || cart.items.length === 0) {
    throw createHttpError(400, "Your bag is empty.", "EMPTY_CART");
  }

  const items = [];
  let subtotal = 0;

  for (const cartItem of cart.items) {
    const product = await getCatalogProduct(cartItem.productId);
    if (!product) {
      throw createHttpError(
        400,
        "One of the items in your bag is no longer available.",
        "ITEM_UNAVAILABLE"
      );
    }
    if (cartItem.quantity > product.stock) {
      throw createHttpError(
        400,
        `Insufficient stock for ${product.name}.`,
        "INSUFFICIENT_STOCK"
      );
    }

    subtotal += product.sellingPrice * cartItem.quantity;
    items.push({
      productId: product.id,
      name: product.name,
      image: product.image || "",
      size: cartItem.size,
      color: cartItem.color || "",
      quantity: cartItem.quantity,
      price: product.sellingPrice
    });
  }

  const shipping = calculateShipping(subtotal, items.length > 0);
  const total = subtotal + shipping;

  return { cart, items, subtotal, shipping, total };
}

export function buildCheckoutFingerprint(userId, customer, items, total) {
  const canonical = JSON.stringify({
    userId: String(userId),
    pincode: customer.pincode,
    houseBuilding: customer.houseBuilding.toLowerCase(),
    street: customer.street.toLowerCase(),
    total,
    items: items.map((item) => ({
      productId: item.productId,
      size: item.size,
      color: item.color || "",
      quantity: item.quantity
    }))
  });
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export async function saveAddressIfRequested(user, customer, saveAddress) {
  if (!saveAddress || !user || !Array.isArray(user.addresses)) return;

  const alreadyExists = user.addresses.some(
    (addr) =>
      addr.houseBuilding?.toLowerCase() === customer.houseBuilding.toLowerCase() &&
      addr.street?.toLowerCase() === customer.street.toLowerCase() &&
      addr.pincode === customer.pincode
  );
  if (alreadyExists) return;

  const shouldBeDefault = user.addresses.length === 0;
  user.addresses.push({
    fullName: customer.name,
    phone: customer.phone,
    houseBuilding: customer.houseBuilding,
    street: customer.street,
    city: customer.city,
    district: customer.district,
    state: customer.state,
    pincode: customer.pincode,
    isDefault: shouldBeDefault
  });
  await user.save();
}
