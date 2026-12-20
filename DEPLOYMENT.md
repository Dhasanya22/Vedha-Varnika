# Vedha Varnika – Production Setup & Deployment Guide

This guide prepares **Vedha Varnika – Art Meets Tradition** for safe GitHub hosting and production deployment once your business credentials and assets are ready.

> **Important:** Do **not** deploy publicly or activate live payments until `.env` secrets are configured and real MongoDB Atlas + Razorpay Test Mode verification passes.

---

## 1. Security & GitHub Checklist

Before pushing to GitHub:

1. Confirm `.gitignore` excludes `node_modules/`, `.env`, `.env.local`, and `.env.*.local`.
2. Never commit database connection strings, `JWT_SECRET`, `RAZORPAY_KEY_SECRET`, or `.env` files.
3. Verify placeholder values in `.env.example` contain no real secrets.
4. Keep `COOKIE_SECURE=true` and a random 32+ character `JWT_SECRET` in production (`NODE_ENV=production`).

---

## 2. MongoDB Atlas Setup

1. Create a cluster in MongoDB Atlas.
2. Create a database user with strong credentials (`readWrite` on your `vedha_varnika` database).
3. Under **Network Access**, allow your hosting provider's outbound IPs (or restrict appropriately).
4. Copy the **Drivers (`mongodb+srv://...`)** URI into `MONGODB_URI` (URL-encode special password characters).

---

## 3. Razorpay Configuration

### Test Mode (Initial Launch Verification)
1. Log into Razorpay Dashboard and switch to **Test Mode**.
2. Generate Test API Keys (`rzp_test_...` and secret).
3. Set environment variables:
   - `RAZORPAY_MODE=test`
   - `RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_SECRET=...`
4. Verify `/api/payments/razorpay/config` returns `"configured": true` and `"mode": "test"` (never exposing `keySecret`).

> Live Mode (`RAZORPAY_MODE=live` with `rzp_live_...` keys) is blocked while `RAZORPAY_MODE=test`. Do not switch to `live` without explicit owner approval and KYC-verified keys.

---

## 4. Environment Variables Matrix

| Variable | Local Development | Production | Notes |
| --- | --- | --- | --- |
| `PORT` | `5000` | Platform-assigned (`process.env.PORT`) | Server binds automatically |
| `NODE_ENV` | `development` | `production` | Enforces mandatory `JWT_SECRET` |
| `MONGODB_URI` | `mongodb+srv://...` | `mongodb+srv://...` | Required for auth, wishlist, cart, addresses, orders |
| `JWT_SECRET` | 32+ random chars | Strong unique 32+ random chars | Server refuses startup in `production` if unset |
| `JWT_EXPIRES_IN` | `12h` | `12h` | Session lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5000` | `https://your-domain.example` | Supports comma-separated origins if split hosting |
| `COOKIE_SECURE` | `false` (HTTP localhost) | `true` (HTTPS) | Must be `true` in production |
| `RAZORPAY_MODE` | `test` | `test` (until live approval) | Separates test keys from live keys |
| `RAZORPAY_KEY_ID` | `rzp_test_...` | `rzp_test_...` | Public checkout key only |
| `RAZORPAY_KEY_SECRET` | Secret value | Secret value | Backend-only HMAC & order creation |
| `ADMIN_EMAILS` | `admin@yourdomain.com` | Comma-separated admin emails | Grants `admin` role at `/admin.html` |
| `SMTP_HOST` | `smtp.gmail.com` | `smtp.gmail.com` | Outgoing mail host |
| `SMTP_PORT` | `587` | `587` | `587` (STARTTLS) or `465` (SSL) |
| `SMTP_SECURE` | `false` | `false` (`true` if port `465`) | TLS mode |
| `SMTP_USER` | `your-email@gmail.com` | Store email address | SMTP login username |
| `SMTP_PASS` | 16-char App Password | 16-char App Password | Never commit real App Password |
| `SMTP_FROM` | `"Vedha Varnika" <...>` | `"Vedha Varnika" <...>` | Sender display header |

---

## 5. Recommended Deployment (Single Node.js Service on Render)

Because the Express backend serves both the static storefront (`*.html`, `styles.css`, `script.js`, `admin.js`, `assets/`) and `/api/*` on the same origin, `httpOnly` session cookies (`vv_token`) work reliably without cross-site cookie issues.

1. Push the repository (excluding `.env` and `node_modules`) to GitHub.
2. In Render, create a **New Web Service** (or use `render.yaml`):
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add the environment variables from Section 4 in the Render dashboard.
4. Wait for deploy completion, then verify:
   - `GET https://<your-app>/api/health` returns `{"ok":true,"service":"vedha-varnika-api","dbConnected":true}`.
   - `GET https://<your-app>/api/payments/razorpay/config` returns `{"configured":true,"mode":"test",...}`.
   - Public requests to `/.env`, `/server/config/env.js`, `/package.json`, and `/render.yaml` return `404`.
   - Customer registration, wishlist, cart, saved addresses, COD order, Razorpay Test Mode order verification, cancellation, and `/admin.html` RBAC work cleanly over HTTPS.

---

## 6. Pending Business Items Before Live Customer Launch

1. Supply MongoDB Atlas `MONGODB_URI` in `.env` / host environment variables.
2. Supply Razorpay Test Mode credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
3. Supply administrator email(s) for `ADMIN_EMAILS`.
4. Replace sample placeholder product data and `assets/*.svg` placeholders (including final `Logo.jpeg`, product photos, pricing, stock, colours, and size guide measurements).
5. Optionally configure SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) in `.env` / host environment variables to send Registration, Order Confirmation, and Forgot Password emails.
