import express from "express";
import { Order, ORDER_STATUSES } from "../models/Order.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import { serializeOrder } from "../services/orderService.js";
import { restoreOrderStock } from "../services/productService.js";

const router = express.Router();

router.use(requireAdmin);

function isValidHttpsUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const statusFilter = String(req.query?.status || "").trim();
    const paymentFilter = String(req.query?.paymentStatus || "").trim();
    const queryText = String(req.query?.q || "").trim().toLowerCase();

    const allOrders = await Order.find({}).sort({ createdAt: -1 });
    const serializedAll = allOrders.map(serializeOrder);

    const summary = serializedAll.reduce(
      (acc, order) => {
        acc.total += 1;
        if (order.status === "Pending" || order.status === "Confirmed") acc.pending += 1;
        else if (order.status === "Processing" || order.status === "Shipped") acc.inTransit += 1;
        else if (order.status === "Delivered") acc.delivered += 1;
        else if (order.status === "Cancelled") acc.cancelled += 1;
        return acc;
      },
      { total: 0, pending: 0, inTransit: 0, delivered: 0, cancelled: 0 }
    );

    const filtered = serializedAll.filter((order) => {
      if (statusFilter && statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (paymentFilter && paymentFilter !== "all" && order.paymentStatus !== paymentFilter) {
        return false;
      }
      if (queryText) {
        const haystack = [
          order.orderNumber,
          order.customer?.name,
          order.customer?.email,
          order.customer?.phone,
          order.customer?.city,
          order.customer?.pincode,
          order.razorpayOrderId,
          order.razorpayPaymentId
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(queryText)) return false;
      }
      return true;
    });

    res.json({
      orders: filtered,
      summary,
      statuses: ORDER_STATUSES
    });
  })
);

router.get(
  "/:orderNumber",
  asyncHandler(async (req, res) => {
    const orderNumber = String(req.params.orderNumber || "").trim().toUpperCase();
    const order = await Order.findOne({ orderNumber });
    if (!order) {
      throw createHttpError(404, "Order not found.", "ORDER_NOT_FOUND");
    }
    res.json({ order: serializeOrder(order) });
  })
);

router.patch(
  "/:orderNumber/status",
  asyncHandler(async (req, res) => {
    const orderNumber = String(req.params.orderNumber || "").trim().toUpperCase();
    const nextStatus = String(req.body?.status || "").trim();
    const note = String(req.body?.note || "").trim().slice(0, 240);
    const courier = req.body?.courier !== undefined ? String(req.body.courier || "").trim().slice(0, 80) : undefined;
    const trackingCode = req.body?.trackingCode !== undefined ? String(req.body.trackingCode || "").trim().slice(0, 80) : undefined;
    const trackingUrl = req.body?.trackingUrl !== undefined ? String(req.body.trackingUrl || "").trim().slice(0, 300) : undefined;
    const requestedPaymentStatus = req.body?.paymentStatus !== undefined ? String(req.body.paymentStatus || "").trim() : undefined;

    if (!ORDER_STATUSES.includes(nextStatus)) {
      throw createHttpError(
        400,
        `Invalid order status. Allowed statuses: ${ORDER_STATUSES.join(", ")}.`,
        "INVALID_ORDER_STATUS"
      );
    }

    if (trackingUrl !== undefined && !isValidHttpsUrl(trackingUrl)) {
      throw createHttpError(
        400,
        "Tracking URL must start with https://.",
        "INVALID_TRACKING_URL"
      );
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) {
      throw createHttpError(404, "Order not found.", "ORDER_NOT_FOUND");
    }

    if (requestedPaymentStatus !== undefined) {
      if (
        order.paymentMethod === "Razorpay" &&
        requestedPaymentStatus === "Paid" &&
        !order.paymentVerifiedAt
      ) {
        throw createHttpError(
          400,
          "Razorpay orders cannot be marked Paid manually without verified Razorpay payment signature.",
          "PAYMENT_VERIFICATION_REQUIRED"
        );
      }

      if (
        requestedPaymentStatus === "Paid" &&
        order.paymentMethod === "Cash on Delivery"
      ) {
        order.paymentStatus = "Paid";
      } else if (
        order.paymentMethod === "Razorpay" &&
        requestedPaymentStatus === "Refunded" &&
        (order.paymentStatus === "Refund Pending" || order.paymentStatus === "Paid")
      ) {
        order.paymentStatus = "Refunded";
      } else if (requestedPaymentStatus !== order.paymentStatus) {
        throw createHttpError(
          400,
          "Unsupported payment status transition.",
          "INVALID_PAYMENT_STATUS"
        );
      }
    }

    const previousStatus = order.status;
    order.status = nextStatus;

    if (courier !== undefined) order.courier = courier;
    if (trackingCode !== undefined) order.trackingCode = trackingCode;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;

    let shouldRestoreStock = false;
    if (nextStatus === "Cancelled") {
      order.cancelledAt = order.cancelledAt || new Date();
      if (note) order.cancellationReason = note;
      if (order.paymentMethod === "Razorpay" && order.paymentStatus === "Paid") {
        order.paymentStatus = "Refund Pending";
      } else if (order.paymentStatus === "Pending") {
        order.paymentStatus = "Cancelled";
      }
      if (previousStatus !== "Cancelled" && order.stockReserved) {
        shouldRestoreStock = true;
        order.stockReserved = false;
      }
    }

    if (previousStatus !== nextStatus || note || trackingCode) {
      order.statusHistory = [
        ...(order.statusHistory || []),
        {
          status: nextStatus,
          timestamp: new Date(),
          note: note || `Status updated from ${previousStatus} to ${nextStatus} by admin.`
        }
      ];
    }

    await order.save();
    if (shouldRestoreStock) {
      await restoreOrderStock(order.items || []);
    }
    res.json({
      order: serializeOrder(order),
      message: `Order ${order.orderNumber} updated to ${order.status}.`
    });
  })
);

export default router;
