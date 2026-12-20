import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { isDbConnected } from "../config/db.js";
import { User } from "../models/User.js";

export const AUTH_COOKIE_NAME = "vv_token";

export function sanitizeAddress(address) {
  if (!address) return null;
  return {
    id: String(address._id || address.id || ""),
    fullName: address.fullName || "",
    phone: address.phone || "",
    houseBuilding: address.houseBuilding || "",
    street: address.street || "",
    city: address.city || "",
    district: address.district || "",
    state: address.state || "",
    pincode: address.pincode || "",
    isDefault: Boolean(address.isDefault)
  };
}

export function sanitizeUser(user) {
  if (!user) return null;
  const addresses = Array.isArray(user.addresses)
    ? user.addresses.map(sanitizeAddress).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    : [];
  return {
    id: String(user._id),
    email: user.email,
    name: user.name || "",
    phone: user.phone || "",
    role: user.role || "customer",
    addresses
  };
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role || "customer"
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    path: "/"
  });
}

export function requireDb(req, res, next) {
  if (isDbConnected()) {
    next();
    return;
  }

  res.status(503).json({
    code: "DB_UNCONFIGURED",
    message:
      "MongoDB is not connected yet. Add your MONGODB_URI in .env and restart the server."
  });
}

export async function requireAuth(req, res, next) {
  if (!isDbConnected()) {
    res.status(503).json({
      code: "DB_UNCONFIGURED",
      message:
        "MongoDB is not connected yet. Add your MONGODB_URI in .env and restart the server."
    });
    return;
  }

  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    res.status(401).json({
      code: "AUTH_REQUIRED",
      message: "Please login to continue."
    });
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user) {
      clearAuthCookie(res);
      res.status(401).json({
        code: "AUTH_INVALID",
        message: "Your session is no longer valid. Please login again."
      });
      return;
    }

    req.user = user;
    next();
  } catch {
    clearAuthCookie(res);
    res.status(401).json({
      code: "AUTH_EXPIRED",
      message: "Your session has expired. Please login again."
    });
  }
}

export async function optionalAuth(req, res, next) {
  if (!isDbConnected()) {
    req.user = null;
    next();
    return;
  }

  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    req.user = null;
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = await User.findById(payload.sub);
  } catch {
    req.user = null;
  }

  next();
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      res.status(403).json({
        code: "FORBIDDEN",
        message: "Admin access is required for this resource."
      });
      return;
    }
    next();
  });
}
