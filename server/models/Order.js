import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "", trim: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, default: "", trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      houseBuilding: { type: String, default: "", trim: true },
      street: { type: String, default: "", trim: true },
      city: { type: String, required: true, trim: true },
      district: { type: String, default: "", trim: true },
      state: { type: String, required: true, trim: true },
      address: { type: String, default: "", trim: true },
      pincode: { type: String, required: true, match: /^[0-9]{6}$/ },
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(items) => Array.isArray(items) && items.length > 0, "Order must include at least one item"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Pending",
    },
    statusHistory: {
      type: [
        {
          status: { type: String, enum: ORDER_STATUSES, required: true },
          timestamp: { type: Date, default: Date.now },
          note: { type: String, default: "" },
        },
      ],
      default: () => [{ status: "Pending", timestamp: new Date() }],
    },
    paymentMethod: { type: String, required: true, trim: true },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Cancelled", "Refund Pending", "Refunded"],
      default: "Pending",
    },
    razorpayOrderId: { type: String, default: "", index: true },
    razorpayPaymentId: { type: String, default: "", index: true },
    paymentVerifiedAt: { type: Date, default: null },
    paymentFailureReason: { type: String, default: "" },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, default: "" },
    stockReserved: { type: Boolean, default: false },
    checkoutFingerprint: { type: String, default: "" },
    trackingCode: { type: String, default: "" },
    courier: { type: String, default: "" },
    trackingUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
