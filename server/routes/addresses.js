import express from "express";
import { requireAuth, sanitizeAddress } from "../middleware/auth.js";
import { asyncHandler, createHttpError } from "../middleware/errorHandler.js";

const router = express.Router();
const PHONE_PATTERN = /^\d{10}$/;
const PIN_PATTERN = /^\d{6}$/;

router.use(requireAuth);

function serializeAddresses(addresses) {
  return (Array.isArray(addresses) ? addresses : [])
    .map(sanitizeAddress)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

function validateAddressPayload(raw) {
  const fullName = String(raw?.fullName || "").trim();
  const phone = String(raw?.phone || "").trim();
  const houseBuilding = String(raw?.houseBuilding || "").trim();
  const street = String(raw?.street || "").trim();
  const city = String(raw?.city || "").trim();
  const district = String(raw?.district || "").trim();
  const state = String(raw?.state || "").trim();
  const pincode = String(raw?.pincode || "").trim();
  const isDefault = Boolean(raw?.isDefault);

  if (!fullName || fullName.length < 2) {
    throw createHttpError(400, "Please enter the recipient's full name.", "INVALID_ADDRESS");
  }
  if (!PHONE_PATTERN.test(phone)) {
    throw createHttpError(400, "Please enter a valid 10-digit phone number.", "INVALID_ADDRESS");
  }
  if (!houseBuilding) {
    throw createHttpError(400, "Please enter the House / Building details.", "INVALID_ADDRESS");
  }
  if (!street) {
    throw createHttpError(400, "Please enter the Street / Locality.", "INVALID_ADDRESS");
  }
  if (!city) {
    throw createHttpError(400, "Please enter the City / Town.", "INVALID_ADDRESS");
  }
  if (!district) {
    throw createHttpError(400, "Please enter the District.", "INVALID_ADDRESS");
  }
  if (!state) {
    throw createHttpError(400, "Please enter the State.", "INVALID_ADDRESS");
  }
  if (!PIN_PATTERN.test(pincode)) {
    throw createHttpError(400, "Please enter a valid 6-digit PIN code.", "INVALID_ADDRESS");
  }

  return {
    fullName,
    phone,
    houseBuilding,
    street,
    city,
    district,
    state,
    pincode,
    isDefault
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json({ addresses: serializeAddresses(req.user.addresses) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = validateAddressPayload(req.body);
    const shouldBeDefault = payload.isDefault || req.user.addresses.length === 0;

    if (shouldBeDefault) {
      req.user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    req.user.addresses.push({ ...payload, isDefault: shouldBeDefault });
    await req.user.save();

    const saved = req.user.addresses[req.user.addresses.length - 1];
    res.status(201).json({
      address: sanitizeAddress(saved),
      addresses: serializeAddresses(req.user.addresses),
      message: "Delivery address added."
    });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.id);
    if (!address) {
      throw createHttpError(404, "Saved address not found.", "ADDRESS_NOT_FOUND");
    }

    const payload = validateAddressPayload(req.body);
    const wasDefault = Boolean(address.isDefault);
    const shouldBeDefault = payload.isDefault || req.user.addresses.length === 1;

    if (shouldBeDefault) {
      req.user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    address.fullName = payload.fullName;
    address.phone = payload.phone;
    address.houseBuilding = payload.houseBuilding;
    address.street = payload.street;
    address.city = payload.city;
    address.district = payload.district;
    address.state = payload.state;
    address.pincode = payload.pincode;
    address.isDefault = shouldBeDefault;

    if (wasDefault && !shouldBeDefault && req.user.addresses.length > 1) {
      const fallback = req.user.addresses.find((item) => String(item._id) !== String(address._id));
      if (fallback) fallback.isDefault = true;
    }

    await req.user.save();
    res.json({
      address: sanitizeAddress(address),
      addresses: serializeAddresses(req.user.addresses),
      message: "Delivery address updated."
    });
  })
);

router.patch(
  "/:id/default",
  asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.id);
    if (!address) {
      throw createHttpError(404, "Saved address not found.", "ADDRESS_NOT_FOUND");
    }

    req.user.addresses.forEach((addr) => {
      addr.isDefault = String(addr._id) === String(address._id);
    });

    await req.user.save();
    res.json({
      addresses: serializeAddresses(req.user.addresses),
      message: "Default delivery address updated."
    });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const address = req.user.addresses.id(req.params.id);
    if (!address) {
      throw createHttpError(404, "Saved address not found.", "ADDRESS_NOT_FOUND");
    }

    const wasDefault = Boolean(address.isDefault);
    address.deleteOne();

    if (wasDefault && req.user.addresses.length > 0) {
      req.user.addresses[0].isDefault = true;
    }

    await req.user.save();
    res.json({
      addresses: serializeAddresses(req.user.addresses),
      message: "Delivery address removed."
    });
  })
);

export default router;
