import crypto from "node:crypto";
import { env } from "../config/env.js";
import { createHttpError } from "../middleware/errorHandler.js";

let razorpayFetchImpl = (...args) => globalThis.fetch(...args);

export function setRazorpayFetchForTest(customFetch) {
  razorpayFetchImpl = customFetch || ((...args) => globalThis.fetch(...args));
}

export function isPlaceholderRazorpayValue(value) {
  if (!value || typeof value !== "string") return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes("your_key_id") ||
    trimmed.includes("your_razorpay") ||
    trimmed.includes("<") ||
    trimmed.startsWith("replace_with_")
  );
}

export function getRazorpayConfigStatus(overrideEnv = env) {
  const mode = overrideEnv.razorpayMode === "live" ? "live" : "test";
  const keyId = String(overrideEnv.razorpayKeyId || "").trim();
  const keySecret = String(overrideEnv.razorpayKeySecret || "").trim();

  if (isPlaceholderRazorpayValue(keyId) || isPlaceholderRazorpayValue(keySecret)) {
    return {
      configured: false,
      mode,
      keyId: "",
      reason:
        "Razorpay Test Mode credentials are not configured in .env yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable online payments."
    };
  }

  if (mode !== "live" && keyId.startsWith("rzp_live_")) {
    return {
      configured: false,
      mode,
      keyId: "",
      blockedLiveKey: true,
      reason:
        "Live Razorpay credentials (rzp_live_*) are blocked while RAZORPAY_MODE=test."
    };
  }

  if (mode === "live" && keyId.startsWith("rzp_test_")) {
    return {
      configured: false,
      mode,
      keyId: "",
      reason: "Test Razorpay key cannot be used when RAZORPAY_MODE=live."
    };
  }

  return {
    configured: true,
    mode,
    keyId
  };
}

export async function createRazorpayOrder(
  { amountPaise, currency = "INR", receipt, notes = {} },
  overrideEnv = env
) {
  const status = getRazorpayConfigStatus(overrideEnv);
  if (!status.configured) {
    throw createHttpError(
      status.blockedLiveKey ? 400 : 503,
      status.reason,
      status.blockedLiveKey ? "RAZORPAY_LIVE_KEY_BLOCKED" : "RAZORPAY_UNCONFIGURED"
    );
  }

  const credentials = Buffer.from(
    `${overrideEnv.razorpayKeyId}:${overrideEnv.razorpayKeySecret}`
  ).toString("base64");

  const response = await razorpayFetchImpl("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: Math.round(amountPaise),
      currency,
      receipt,
      notes,
      payment_capture: 1
    })
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.id) {
    const gatewayMessage =
      payload?.error?.description ||
      "Unable to initialize Razorpay payment order. Please try again or use Cash on Delivery.";
    throw createHttpError(502, gatewayMessage, "RAZORPAY_ORDER_FAILED");
  }

  return {
    id: payload.id,
    amount: payload.amount,
    currency: payload.currency || "INR",
    receipt: payload.receipt || receipt,
    status: payload.status || "created"
  };
}

export function verifyRazorpaySignature(
  { razorpayOrderId, razorpayPaymentId, razorpaySignature },
  overrideEnv = env
) {
  const status = getRazorpayConfigStatus(overrideEnv);
  if (!status.configured) {
    throw createHttpError(
      status.blockedLiveKey ? 400 : 503,
      status.reason,
      status.blockedLiveKey ? "RAZORPAY_LIVE_KEY_BLOCKED" : "RAZORPAY_UNCONFIGURED"
    );
  }

  const orderId = String(razorpayOrderId || "").trim();
  const paymentId = String(razorpayPaymentId || "").trim();
  const signature = String(razorpaySignature || "").trim();

  if (!orderId || !paymentId || !signature) {
    return false;
  }

  const expectedHex = crypto
    .createHmac("sha256", overrideEnv.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
