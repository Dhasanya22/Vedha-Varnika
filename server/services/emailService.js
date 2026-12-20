import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let customTransportForTest = null;
let cachedTransportKey = "";
let cachedTransport = null;

export function setMailTransportForTest(transport) {
  customTransportForTest = transport || null;
}

export function isPlaceholderSmtpValue(value) {
  if (!value || typeof value !== "string") return true;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return true;
  return (
    trimmed.includes("your-email@") ||
    trimmed.includes("your_email@") ||
    trimmed.includes("your_sender_email@") ||
    trimmed.includes("your_gmail_app_password") ||
    trimmed.includes("your_16_char_gmail_app_password") ||
    trimmed.includes("your_smtp_") ||
    trimmed.includes("<") ||
    trimmed.startsWith("replace_with_")
  );
}

export function getSmtpConfigStatus(overrideEnv = env) {
  const host = String(overrideEnv.smtpHost || "").trim();
  const user = String(overrideEnv.smtpUser || "").trim();
  const pass = String(overrideEnv.smtpPass || "").trim();
  const port = Number(overrideEnv.smtpPort) || 587;
  const secure = Boolean(overrideEnv.smtpSecure) || port === 465;
  const from = String(overrideEnv.smtpFrom || user || "").trim();

  if (
    isPlaceholderSmtpValue(host) ||
    isPlaceholderSmtpValue(user) ||
    isPlaceholderSmtpValue(pass)
  ) {
    return {
      configured: false,
      reason:
        "SMTP email credentials are not configured yet. Add SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail App Password) in .env and restart the server."
    };
  }

  return {
    configured: true,
    host,
    port,
    secure,
    user,
    pass,
    from: from || `"Vedha Varnika" <${user}>`
  };
}

function getTransporter(overrideEnv = env) {
  if (customTransportForTest) {
    return { transporter: customTransportForTest, from: overrideEnv.smtpFrom || "Vedha Varnika <noreply@vedhavarnika.test>" };
  }

  const status = getSmtpConfigStatus(overrideEnv);
  if (!status.configured) return null;

  const key = `${status.host}|${status.port}|${status.secure}|${status.user}|${status.pass}`;
  if (!cachedTransport || cachedTransportKey !== key) {
    cachedTransport = nodemailer.createTransport({
      host: status.host,
      port: status.port,
      secure: status.secure,
      auth: {
        user: status.user,
        pass: status.pass
      }
    });
    cachedTransportKey = key;
  }

  return { transporter: cachedTransport, from: status.from };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatInr(amount) {
  return `INR ${Number(amount || 0).toLocaleString("en-IN")}`;
}

function buildEmailLayout({ title, intro, bodyHtml }) {
  return `
    <div style="margin:0;padding:24px;background:#f8f4ec;font-family:Arial,Helvetica,sans-serif;color:#1d1612;">
      <div style="max-width:600px;margin:0 auto;background:#fffaf2;border:1px solid #eadcc6;border-radius:8px;overflow:hidden;">
        <div style="padding:18px 24px;background:#7a2f45;color:#fffaf2;text-align:center;">
          <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#eadcc6;">Art Meets Tradition</p>
          <h1 style="margin:6px 0 0;font-family:Georgia,serif;font-size:24px;font-weight:600;letter-spacing:1px;">VEDHA VARNIKA</h1>
        </div>
        <div style="padding:24px;">
          <h2 style="margin:0 0 12px;font-family:Georgia,serif;color:#5d1e32;font-size:22px;">${escapeHtml(title)}</h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#3a2b23;">${escapeHtml(intro)}</p>
          ${bodyHtml}
          <hr style="border:none;border-top:1px solid #eadcc6;margin:24px 0 16px;" />
          <p style="margin:0;font-size:12px;line-height:1.5;color:#806956;">
            Vedha Varnika &ndash; Art Meets Tradition<br />
            Owned &amp; Managed By: Nandhitha Nagarajan &amp; Abishek V<br />
            No. 58, Thillai Illam, Thirumanilayur Agraharam, Thirumanilayur, Karur, Tamil Nadu, India.
          </p>
        </div>
      </div>
    </div>
  `;
}

async function deliverEmail({ to, subject, text, html }, overrideEnv = env) {
  const client = getTransporter(overrideEnv);
  if (!client) {
    const status = getSmtpConfigStatus(overrideEnv);
    return { sent: false, configured: false, reason: status.reason };
  }

  try {
    const info = await client.transporter.sendMail({
      from: client.from,
      to,
      subject,
      text,
      html
    });
    return { sent: true, configured: true, messageId: info?.messageId || "" };
  } catch (error) {
    console.error("[mail] Failed to send email:", error.message);
    return {
      sent: false,
      configured: true,
      reason: error.message || "Email delivery failed."
    };
  }
}

export async function sendRegistrationEmail(user, overrideEnv = env) {
  const displayName = user?.name || String(user?.email || "").split("@")[0] || "Customer";
  const storeUrl = (overrideEnv.clientOrigin || "http://localhost:5000").split(",")[0].trim();

  return deliverEmail(
    {
      to: user.email,
      subject: "Welcome to Vedha Varnika – Account Confirmed",
      text: `Namaste ${displayName},\n\nWelcome to Vedha Varnika – Art Meets Tradition! Your account (${user.email}) has been successfully created.\n\nVisit the store: ${storeUrl}/shop.html\n\nThank you for choosing Vedha Varnika!`,
      html: buildEmailLayout({
        title: "Welcome to Vedha Varnika",
        intro: `Namaste ${displayName}, your customer account (${user.email}) is now active.`,
        bodyHtml: `
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#3a2b23;">
            You can now save favourite styles to your Wishlist, manage your Shopping Cart across devices, save delivery addresses, and track your orders.
          </p>
          <p style="margin:20px 0;">
            <a href="${escapeHtml(storeUrl)}/shop.html" style="display:inline-block;padding:12px 22px;background:#7a2f45;color:#fffaf2;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px;">Explore Collections</a>
          </p>
        `
      })
    },
    overrideEnv
  );
}

export async function sendOrderConfirmationEmail(order, overrideEnv = env) {
  const storeUrl = (overrideEnv.clientOrigin || "http://localhost:5000").split(",")[0].trim();
  const trackUrl = `${storeUrl}/track.html?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.customer.email)}`;
  const itemsText = (order.items || [])
    .map(
      (item) =>
        `- ${item.name} (${item.size}${item.color ? `, ${item.color}` : ""}) x ${item.quantity}: ${formatInr(item.price * item.quantity)}`
    )
    .join("\n");

  const itemsRowsHtml = (order.items || [])
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #eadcc6;font-size:13px;">
            <strong>${escapeHtml(item.name)}</strong><br />
            <span style="color:#806956;">Size: ${escapeHtml(item.size)}${item.color ? ` | Colour: ${escapeHtml(item.color)}` : ""} | Qty: ${Number(item.quantity)}</span>
          </td>
          <td style="padding:8px 0;border-bottom:1px solid #eadcc6;text-align:right;font-size:13px;font-weight:700;">
            ${escapeHtml(formatInr(item.price * item.quantity))}
          </td>
        </tr>
      `
    )
    .join("");

  const deliveryAddress =
    order.customer?.address ||
    [
      order.customer?.houseBuilding,
      order.customer?.street,
      order.customer?.city,
      order.customer?.district,
      order.customer?.state
    ]
      .filter(Boolean)
      .join(", ") + (order.customer?.pincode ? ` - ${order.customer.pincode}` : "");

  return deliverEmail(
    {
      to: order.customer.email,
      subject: `Order Confirmed: ${order.orderNumber} – Vedha Varnika`,
      text: `Namaste ${order.customer.name},\n\nThank you for your order (${order.orderNumber}) with Vedha Varnika.\nStatus: ${order.status}\nPayment: ${order.paymentMethod} (${order.paymentStatus})\n\nItems:\n${itemsText}\n\nSubtotal: ${formatInr(order.subtotal)}\nShipping: ${order.shipping ? formatInr(order.shipping) : "Free"}\nFinal Total: ${formatInr(order.total)}\n\nDelivery Address:\n${deliveryAddress}\n\nTrack your order: ${trackUrl}`,
      html: buildEmailLayout({
        title: `Order Confirmed: ${order.orderNumber}`,
        intro: `Thank you, ${order.customer.name}. We have received your order and recorded your details below.`,
        bodyHtml: `
          <p style="margin:0 0 12px;font-size:13px;"><strong>Order Status:</strong> ${escapeHtml(order.status)} &nbsp;|&nbsp; <strong>Payment:</strong> ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</p>
          ${order.razorpayPaymentId ? `<p style="margin:0 0 12px;font-size:12px;color:#806956;">Payment ID: ${escapeHtml(order.razorpayPaymentId)}</p>` : ""}
          <table style="width:100%;border-collapse:collapse;margin:12px 0;">
            ${itemsRowsHtml}
          </table>
          <p style="margin:8px 0 4px;font-size:13px;">Subtotal: <strong>${escapeHtml(formatInr(order.subtotal))}</strong> &nbsp;|&nbsp; Shipping: <strong>${order.shipping ? escapeHtml(formatInr(order.shipping)) : "Free"}</strong></p>
          <p style="margin:0 0 16px;font-size:16px;color:#5d1e32;">Final Total: <strong>${escapeHtml(formatInr(order.total))}</strong></p>
          <div style="padding:12px;background:#f8f4ec;border:1px solid #eadcc6;border-radius:6px;font-size:13px;margin-bottom:16px;">
            <strong>Delivery Address:</strong><br />
            ${escapeHtml(order.customer.name)} (${escapeHtml(order.customer.phone)})<br />
            ${escapeHtml(deliveryAddress)}
          </div>
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;padding:12px 22px;background:#7a2f45;color:#fffaf2;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px;">Track Order</a>
        `
      })
    },
    overrideEnv
  );
}

export async function sendPasswordResetEmail(user, resetUrl, overrideEnv = env) {
  const displayName = user?.name || String(user?.email || "").split("@")[0] || "Customer";

  return deliverEmail(
    {
      to: user.email,
      subject: "Reset Your Password – Vedha Varnika",
      text: `Namaste ${displayName},\n\nWe received a request to reset the password for your Vedha Varnika account (${user.email}).\n\nOpen this link within 60 minutes to choose a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
      html: buildEmailLayout({
        title: "Reset Your Password",
        intro: `Namaste ${displayName}, use the button below within 60 minutes to choose a new password for ${user.email}.`,
        bodyHtml: `
          <p style="margin:20px 0;">
            <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 22px;background:#7a2f45;color:#fffaf2;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px;">Set New Password</a>
          </p>
          <p style="margin:0;font-size:12px;color:#806956;">If you did not request a password reset, you can safely ignore this email.</p>
        `
      })
    },
    overrideEnv
  );
}

export async function sendEnquiryNotificationEmail(enquiry, overrideEnv = env) {
  const recipients = [
    ...(Array.isArray(overrideEnv.adminEmails) ? overrideEnv.adminEmails : []),
    overrideEnv.smtpUser
  ]
    .map((entry) => String(entry || "").trim())
    .filter((entry) => entry && !isPlaceholderSmtpValue(entry));

  const targetEmail = recipients[0];
  if (!targetEmail) {
    return { sent: false, configured: false, reason: "No admin or SMTP recipient configured." };
  }

  return deliverEmail(
    {
      to: targetEmail,
      subject: `New Customer Enquiry (${enquiry.reference}): ${enquiry.subject}`,
      text: `New Contact Us enquiry received on Vedha Varnika.\n\nReference: ${enquiry.reference}\nFrom: ${enquiry.name} (${enquiry.email})\nSubject: ${enquiry.subject}\n\nMessage:\n${enquiry.message}`,
      html: buildEmailLayout({
        title: `New Enquiry: ${enquiry.reference}`,
        intro: `Received from ${enquiry.name} (${enquiry.email}) via Contact Us.`,
        bodyHtml: `
          <p style="margin:0 0 8px;font-size:13px;"><strong>Subject:</strong> ${escapeHtml(enquiry.subject)}</p>
          <div style="padding:12px;background:#f8f4ec;border:1px solid #eadcc6;border-radius:6px;font-size:13px;white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>
        `
      })
    },
    overrideEnv
  );
}
