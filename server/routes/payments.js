import express from "express";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import {
  buildCartOrderSnapshot,
  buildCheckoutFingerprint,
  generateOrderNumber,
  saveAddressIfRequested,
  serializeOrder,
  validateCustomer
} from "../services/orderService.js";
import {
  createRazorpayOrder,
  getRazorpayConfigStatus,
  verifyRazorpaySignature
} from "../services/razorpayService.js";
import { sendOrderConfirmationEmail } from "../services/emailService.js";
import { reserveOrderStock, restoreOrderStock } from "../services/productService.js";

const router = express.Router();
const inFlightOrderUsers = new Set();

router.get("/razorpay/config", (req, res) => {
  const status = getRazorpayConfigStatus();
  res.json({
    configured: status.configured,
    mode: status.mode,
    keyId: status.configured ? status.keyId : "",
    reason: status.configured ? "" : status.reason
  });
});

router.post(
  "/razorpay/order",
  requireAuth,
  asyncHandler(async (req, res) => {
    const configStatus = getRazorpayConfigStatus();
    if (!configStatus.configured) {
      throw createHttpError(
        configStatus.blockedLiveKey ? 400 : 503,
        configStatus.reason,
        configStatus.blockedLiveKey ? "RAZORPAY_LIVE_KEY_BLOCKED" : "RAZORPAY_UNCONFIGURED"
      );
    }

    const userKey = String(req.user._id);
    if (inFlightOrderUsers.has(userKey)) {
      throw createHttpError(
        409,
        "A payment order is already being initialized. Please wait a moment.",
        "DUPLICATE_PAYMENT_REQUEST"
      );
    }

    inFlightOrderUsers.add(userKey);
    try {
      const customer = validateCustomer(req.body?.customer, req.user.email);
      const { items, subtotal, shipping, total } = await buildCartOrderSnapshot(req.user._id);
      const fingerprint = buildCheckoutFingerprint(req.user._id, customer, items, total);

      // Prevent duplicate pending orders for the exact same customer/cart attempt.
      const existingPending = await Order.findOne({
        user: req.user._id,
        paymentMethod: "Razorpay",
        paymentStatus: "Pending"
      });

      if (existingPending && existingPending.checkoutFingerprint === fingerprint && existingPending.razorpayOrderId) {
        res.json({
          reused: true,
          order: serializeOrder(existingPending),
          razorpayOrder: {
            id: existingPending.razorpayOrderId,
            amount: Math.round(existingPending.total * 100),
            currency: "INR",
            keyId: configStatus.keyId,
            mode: configStatus.mode
          }
        });
        return;
      }

      if (existingPending) {
        existingPending.paymentStatus = "Cancelled";
        existingPending.status = "Cancelled";
        existingPending.paymentFailureReason = "Superseded by an updated checkout attempt.";
        existingPending.statusHistory = [
          ...(existingPending.statusHistory || []),
          { status: "Cancelled", note: "Superseded by updated checkout attempt." }
        ];
        await existingPending.save();
      }

      const orderNumber = generateOrderNumber();
      const razorpayOrder = await createRazorpayOrder({
        amountPaise: Math.round(total * 100),
        currency: "INR",
        receipt: orderNumber,
        notes: {
          orderNumber,
          userId: userKey,
          mode: configStatus.mode
        }
      });

      const order = await Order.create({
        orderNumber,
        user: req.user._id,
        customer,
        items,
        subtotal,
        shipping,
        total,
        status: "Pending",
        statusHistory: [
          {
            status: "Pending",
            timestamp: new Date(),
            note: `Awaiting Razorpay (${configStatus.mode} mode) payment verification.`
          }
        ],
        paymentMethod: "Razorpay",
        paymentStatus: "Pending",
        razorpayOrderId: razorpayOrder.id,
        checkoutFingerprint: fingerprint
      });

      res.status(201).json({
        order: serializeOrder(order),
        razorpayOrder: {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          keyId: configStatus.keyId,
          mode: configStatus.mode
        }
      });
    } finally {
      inFlightOrderUsers.delete(userKey);
    }
  })
);

router.post(
  "/razorpay/verify",
  requireAuth,
  asyncHandler(async (req, res) => {
    const razorpayOrderId = String(req.body?.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(req.body?.razorpay_payment_id || "").trim();
    const razorpaySignature = String(req.body?.razorpay_signature || "").trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw createHttpError(
        400,
        "Missing Razorpay verification fields.",
        "MISSING_PAYMENT_FIELDS"
      );
    }

    const order = await Order.findOne({
      razorpayOrderId,
      user: req.user._id
    });

    if (!order) {
      throw createHttpError(404, "Matching payment order was not found.", "ORDER_NOT_FOUND");
    }

    if (order.paymentStatus === "Paid") {
      throw createHttpError(
        409,
        "Payment for this order has already been verified.",
        "DUPLICATE_PAYMENT"
      );
    }

    const duplicatePayment = await Order.findOne({
      razorpayPaymentId
    });
    if (duplicatePayment && String(duplicatePayment._id) !== String(order._id)) {
      throw createHttpError(
        409,
        "This Razorpay payment ID has already been processed.",
        "DUPLICATE_PAYMENT_ID"
      );
    }

    const isValidSignature = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });

    if (!isValidSignature) {
      order.paymentStatus = "Failed";
      order.paymentFailureReason = "Payment signature verification failed.";
      order.statusHistory = [
        ...(order.statusHistory || []),
        { status: order.status, note: "Razorpay signature verification failed." }
      ];
      await order.save();

      throw createHttpError(
        400,
        "Payment verification failed. Your order has not been marked as paid.",
        "INVALID_PAYMENT_SIGNATURE"
      );
    }

    const stockReserved = await reserveOrderStock(order.items || []);

    order.paymentStatus = "Paid";
    order.status = "Confirmed";
    order.razorpayPaymentId = razorpayPaymentId;
    order.paymentVerifiedAt = new Date();
    order.paymentFailureReason = "";
    order.stockReserved = Boolean(stockReserved || order.stockReserved);
    order.statusHistory = [
      ...(order.statusHistory || []),
      {
        status: "Confirmed",
        timestamp: new Date(),
        note: `Razorpay payment verified (${razorpayPaymentId}).`
      }
    ];
    try {
      await order.save();
    } catch (error) {
      if (stockReserved) {
        await restoreOrderStock(order.items || []);
      }
      throw error;
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (cart && cart.items.length > 0) {
      cart.items = [];
      await cart.save();
    }

    await saveAddressIfRequested(req.user, order.customer, req.body?.saveAddress);

    const mailResult = await sendOrderConfirmationEmail(order);

    res.json({
      verified: true,
      order: serializeOrder(order),
      emailSent: Boolean(mailResult?.sent),
      message: mailResult?.sent
        ? "Payment verified, order confirmed, and confirmation email sent."
        : "Payment verified successfully and your order is confirmed."
    });
  })
);

router.post(
  "/razorpay/failure",
  requireAuth,
  asyncHandler(async (req, res) => {
    const razorpayOrderId = String(req.body?.razorpay_order_id || "").trim();
    const outcome =
      String(req.body?.status || "").trim() === "Cancelled" ? "Cancelled" : "Failed";
    const reason = String(
      req.body?.reason ||
        (outcome === "Cancelled"
          ? "Customer closed Razorpay checkout before completing payment."
          : "Payment was not completed.")
    )
      .trim()
      .slice(0, 240);

    if (!razorpayOrderId) {
      throw createHttpError(400, "Razorpay order ID is required.", "MISSING_ORDER_ID");
    }

    const order = await Order.findOne({
      razorpayOrderId,
      user: req.user._id
    });

    if (!order) {
      throw createHttpError(404, "Matching payment order was not found.", "ORDER_NOT_FOUND");
    }

    if (order.paymentStatus === "Paid") {
      throw createHttpError(
        409,
        "Cannot mark an already verified paid order as failed or cancelled.",
        "ALREADY_PAID"
      );
    }

    order.paymentStatus = outcome;
    order.status = "Cancelled";
    order.paymentFailureReason = reason;
    order.statusHistory = [
      ...(order.statusHistory || []),
      { status: "Cancelled", note: `Payment ${outcome.toLowerCase()}: ${reason}` }
    ];
    await order.save();

    res.json({
      order: serializeOrder(order),
      message:
        outcome === "Cancelled"
          ? "Payment cancelled. Your bag is preserved so you can try again or choose Cash on Delivery."
          : `Payment failed: ${reason}. Your bag is preserved so you can try again.`
    });
  })
);

export default router;
