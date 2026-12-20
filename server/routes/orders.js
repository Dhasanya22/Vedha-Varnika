import express from "express";
import { Order } from "../models/Order.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";
import {
  buildCartOrderSnapshot,
  canCancelOrder,
  generateOrderNumber,
  saveAddressIfRequested,
  serializeOrder,
  validateCustomer
} from "../services/orderService.js";
import { sendOrderConfirmationEmail } from "../services/emailService.js";
import { reserveOrderStock, restoreOrderStock } from "../services/productService.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders: orders.map(serializeOrder) });
  })
);

router.get(
  "/:orderNumber",
  asyncHandler(async (req, res) => {
    const orderNumber = String(req.params.orderNumber || "").trim().toUpperCase();
    const order = await Order.findOne({
      orderNumber,
      user: req.user._id
    });

    if (!order) {
      throw createHttpError(404, "Order not found.", "ORDER_NOT_FOUND");
    }

    res.json({ order: serializeOrder(order) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const customer = validateCustomer(req.body?.customer, req.user.email);
    const rawMethod = String(req.body?.paymentMethod || "cod").trim().toLowerCase();

    if (rawMethod === "razorpay" || rawMethod === "online") {
      throw createHttpError(
        400,
        "Online payments must use the /api/payments/razorpay/order checkout flow.",
        "USE_RAZORPAY_FLOW"
      );
    }

    const { cart, items, subtotal, shipping, total } = await buildCartOrderSnapshot(req.user._id);
    const orderNumber = generateOrderNumber();
    const stockReserved = await reserveOrderStock(items);

    let order;
    try {
      order = await Order.create({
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
            note: "Cash on Delivery order received."
          }
        ],
        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        stockReserved
      });
    } catch (error) {
      if (stockReserved) {
        await restoreOrderStock(items);
      }
      throw error;
    }

    cart.items = [];
    await cart.save();
    await saveAddressIfRequested(req.user, customer, req.body?.saveAddress);

    const mailResult = await sendOrderConfirmationEmail(order);

    res.status(201).json({
      order: serializeOrder(order),
      emailSent: Boolean(mailResult?.sent),
      message: mailResult?.sent
        ? "Order placed successfully. A confirmation email has been sent."
        : "Order placed successfully."
    });
  })
);

router.post(
  "/:orderNumber/cancel",
  asyncHandler(async (req, res) => {
    const orderNumber = String(req.params.orderNumber || "").trim().toUpperCase();
    const reason = String(req.body?.reason || "Cancelled by customer.")
      .trim()
      .slice(0, 240);

    const order = await Order.findOne({
      orderNumber,
      user: req.user._id
    });

    if (!order) {
      throw createHttpError(404, "Order not found.", "ORDER_NOT_FOUND");
    }

    if (!canCancelOrder(order)) {
      throw createHttpError(
        400,
        `Orders in "${order.status}" status are no longer eligible for self-service cancellation. Please contact support for assistance.`,
        "CANCELLATION_NOT_ELIGIBLE"
      );
    }

    order.status = "Cancelled";
    order.cancelledAt = new Date();
    order.cancellationReason = reason || "Cancelled by customer.";

    let note = `Cancelled by customer: ${order.cancellationReason}`;
    if (order.paymentMethod === "Razorpay" && order.paymentStatus === "Paid") {
      order.paymentStatus = "Refund Pending";
      note += " (Verified Razorpay payment marked Refund Pending.)";
    } else if (order.paymentStatus === "Pending") {
      order.paymentStatus = "Cancelled";
    }

    order.statusHistory = [
      ...(order.statusHistory || []),
      { status: "Cancelled", timestamp: new Date(), note }
    ];
    const shouldRestoreStock = Boolean(order.stockReserved);
    if (shouldRestoreStock) {
      order.stockReserved = false;
    }
    await order.save();

    if (shouldRestoreStock) {
      await restoreOrderStock(order.items);
    }

    res.json({
      order: serializeOrder(order),
      message: "Your order has been cancelled."
    });
  })
);

export default router;
