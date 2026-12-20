import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { createApp } from "../index.js";
import { env } from "../config/env.js";
import { isPlaceholderMongoUri } from "../config/db.js";
import { calculateShipping, findCatalogProduct } from "../data/catalog.js";
import { AUTH_COOKIE_NAME, sanitizeUser, signAuthToken } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { Wishlist } from "../models/Wishlist.js";
import { Cart } from "../models/Cart.js";
import { Order, ORDER_STATUSES } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Enquiry } from "../models/Enquiry.js";
import { Review } from "../models/Review.js";
import {
  getRazorpayConfigStatus,
  isPlaceholderRazorpayValue,
  setRazorpayFetchForTest,
  verifyRazorpaySignature,
} from "../services/razorpayService.js";
import {
  getSmtpConfigStatus,
  isPlaceholderSmtpValue,
  setMailTransportForTest,
} from "../services/emailService.js";

async function withServer(run) {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test("catalog helpers calculate shipping and resolve sample products", () => {
  assert.equal(calculateShipping(0, false), 0);
  assert.equal(calculateShipping(500, true), 99);
  assert.equal(calculateShipping(998, true), 99);
  assert.equal(calculateShipping(999, true), 0);
  assert.equal(calculateShipping(2500, true), 0);

  const sample = findCatalogProduct("VV-SAMPLE-001");
  assert.ok(sample);
  assert.equal(sample.category, "Kurtis");
  assert.equal(findCatalogProduct("DOES-NOT-EXIST"), null);
});

test("environment config detects placeholder MongoDB URI safely", () => {
  assert.equal(
    isPlaceholderMongoUri("mongodb+srv://<db_username>:<db_password>@cluster0.mongodb.net/vedha_varnika"),
    true
  );
  assert.equal(isPlaceholderMongoUri(""), true);
  assert.equal(
    isPlaceholderMongoUri("mongodb://127.0.0.1:27017/vedha_varnika"),
    false
  );
});

test("Mongoose schemas enforce validation and passwordHash projection security", () => {
  const invalidUser = new User({ email: "not-an-email", passwordHash: "hash" });
  assert.ok(invalidUser.validateSync().errors.email);

  const validUser = new User({ email: "customer@example.com", passwordHash: "hashed" });
  assert.equal(validUser.validateSync(), undefined);
  assert.equal(User.schema.path("passwordHash").options.select, false);

  const invalidOrder = new Order({
    orderNumber: "VV-1",
    user: new mongoose.Types.ObjectId(),
    customer: {
      name: "Test Customer",
      email: "customer@example.com",
      phone: "9876543210",
      city: "Karur",
      state: "Tamil Nadu",
      pincode: "123",
    },
    items: [],
    subtotal: 1299,
    shipping: 0,
    total: 1299,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
  });
  const orderErrors = invalidOrder.validateSync().errors;
  assert.ok(orderErrors["customer.pincode"]);
  assert.ok(orderErrors.items);
  assert.deepEqual(ORDER_STATUSES, [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ]);

  const validCart = new Cart({
    user: new mongoose.Types.ObjectId(),
    items: [{ productId: "VV-SAMPLE-001", size: "M", color: "Placeholder Shade A", quantity: 2 }],
  });
  assert.equal(validCart.validateSync(), undefined);

  const validWishlist = new Wishlist({
    user: new mongoose.Types.ObjectId(),
    items: [{ productId: "VV-SAMPLE-001", size: "M" }],
  });
  assert.equal(validWishlist.validateSync(), undefined);
});

test("bcrypt password hashing and JWT token helpers work cleanly", async () => {
  const password = "StrongPassword123";
  const hash = await bcrypt.hash(password, 10);
  assert.notEqual(hash, password);
  assert.equal(await bcrypt.compare(password, hash), true);
  assert.equal(await bcrypt.compare("WrongPassword", hash), false);

  const fakeUser = {
    _id: new mongoose.Types.ObjectId(),
    email: "buyer@example.com",
    name: "Buyer",
    phone: "",
    addresses: [],
  };
  const token = signAuthToken(fakeUser);
  const decoded = jwt.verify(token, env.jwtSecret);
  assert.equal(decoded.sub, String(fakeUser._id));
  assert.equal(decoded.email, "buyer@example.com");

  const sanitized = sanitizeUser(fakeUser);
  assert.deepEqual(Object.keys(sanitized), ["id", "email", "name", "phone", "role", "addresses"]);
});

test("Express HTTP API serves catalog/contact, protects private files, and guards unconfigured DB routes with 503", async () => {
  const originalRzp = {
    keyId: env.razorpayKeyId,
    keySecret: env.razorpayKeySecret,
    mode: env.razorpayMode,
  };
  env.razorpayKeyId = "";
  env.razorpayKeySecret = "";
  env.razorpayMode = "test";
  try {
    await withServer(async (baseUrl) => {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = await healthRes.json();
      assert.equal(healthJson.ok, true);
      assert.equal(healthJson.dbConnected, false);
      assert.equal(typeof healthJson.emailConfigured, "boolean");

      const productsRes = await fetch(`${baseUrl}/api/products`);
      assert.equal(productsRes.status, 200);
      const productsJson = await productsRes.json();
      assert.equal(productsJson.products.length, 6);
      assert.deepEqual(productsJson.shippingPolicy, { standardFee: 99, freeThreshold: 999 });

      const kurtisRes = await fetch(`${baseUrl}/api/products?category=Kurtis`);
      const kurtisJson = await kurtisRes.json();
      assert.equal(kurtisJson.products.length, 2);
      assert.equal(kurtisJson.products[0].id, "VV-SAMPLE-001");

      const missingProductRes = await fetch(`${baseUrl}/api/products/UNKNOWN`);
      assert.equal(missingProductRes.status, 404);

      const badContact = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "A", email: "bad", subject: "x", message: "short" }),
      });
      assert.equal(badContact.status, 400);

      const goodContact = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Asha",
          email: "asha@example.com",
          subject: "Order Enquiry",
          message: "Please confirm fabric details for the Kurti placeholder.",
        }),
      });
      assert.equal(goodContact.status, 201);

      // Block sensitive files & server internals
      for (const blockedPath of [
        "/.env",
        "/.env.example",
        "/server/config/env.js",
        "/package.json",
        "/render.yaml",
        "/DEPLOYMENT.md",
      ]) {
        const res = await fetch(`${baseUrl}${blockedPath}`);
        assert.equal(res.status, 404, `${blockedPath} must not be served`);
      }

      // Security headers from Helmet (no X-Powered-By, CSP + nosniff present)
      assert.equal(healthRes.headers.get("x-powered-by"), null);
      assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
      assert.ok(healthRes.headers.get("content-security-policy"));

      const meUnconfigured = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(meUnconfigured.status, 200);
      const meUnconfiguredJson = await meUnconfigured.json();
      assert.equal(meUnconfiguredJson.authenticated, false);
      assert.equal(meUnconfiguredJson.dbConnected, false);
      assert.equal(meUnconfiguredJson.user, null);

      // DB-backed routes honestly return 503 when MONGODB_URI is not yet configured
      for (const [method, endpoint] of [
        ["POST", "/api/auth/register"],
        ["POST", "/api/auth/login"],
        ["PATCH", "/api/auth/me"],
        ["GET", "/api/wishlist"],
        ["GET", "/api/cart"],
        ["GET", "/api/orders"],
        ["GET", "/api/addresses"],
      ]) {
        const res = await fetch(`${baseUrl}${endpoint}`, {
          method,
          headers: { "Content-Type": "application/json" },
          body: method === "POST" ? JSON.stringify({}) : undefined,
        });
        assert.equal(res.status, 503, `${method} ${endpoint} should return 503 without DB`);
        const body = await res.json();
        assert.equal(body.code, "DB_UNCONFIGURED");
      }

      // Static page check
      const homeRes = await fetch(`${baseUrl}/index.html`);
      assert.equal(homeRes.status, 200);
      const homeHtml = await homeRes.text();
      assert.match(homeHtml, /Vedha Varnika/i);

      // Razorpay config endpoint never leaks secrets and reports unconfigured honestly
      const rzpCfgRes = await fetch(`${baseUrl}/api/payments/razorpay/config`);
      assert.equal(rzpCfgRes.status, 200);
      const rzpCfgJson = await rzpCfgRes.json();
      assert.equal(rzpCfgJson.configured, false);
      assert.equal(rzpCfgJson.mode, "test");
      assert.equal(rzpCfgJson.keyId, "");
      assert.equal("keySecret" in rzpCfgJson, false);
    });
  } finally {
    env.razorpayKeyId = originalRzp.keyId;
    env.razorpayKeySecret = originalRzp.keySecret;
    env.razorpayMode = originalRzp.mode;
  }
});

test("Razorpay service detects placeholders, blocks live keys in test mode, and verifies HMAC SHA256 signatures", () => {
  assert.equal(isPlaceholderRazorpayValue("rzp_test_your_key_id"), true);
  assert.equal(isPlaceholderRazorpayValue("your_razorpay_test_secret"), true);
  assert.equal(isPlaceholderRazorpayValue("rzp_test_1234567890abcd"), false);

  const liveInTest = getRazorpayConfigStatus({
    razorpayMode: "test",
    razorpayKeyId: "rzp_live_1234567890abcd",
    razorpayKeySecret: "live_secret_12345",
  });
  assert.equal(liveInTest.configured, false);
  assert.equal(liveInTest.blockedLiveKey, true);

  const validTestCfg = {
    razorpayMode: "test",
    razorpayKeyId: "rzp_test_samplekey123",
    razorpayKeySecret: "sample_test_secret_abc",
  };
  const activeStatus = getRazorpayConfigStatus(validTestCfg);
  assert.equal(activeStatus.configured, true);
  assert.equal(activeStatus.mode, "test");

  const sig = crypto
    .createHmac("sha256", validTestCfg.razorpayKeySecret)
    .update("order_test_1|pay_test_1")
    .digest("hex");

  assert.equal(
    verifyRazorpaySignature(
      {
        razorpayOrderId: "order_test_1",
        razorpayPaymentId: "pay_test_1",
        razorpaySignature: sig,
      },
      validTestCfg
    ),
    true
  );
  assert.equal(
    verifyRazorpaySignature(
      {
        razorpayOrderId: "order_test_1",
        razorpayPaymentId: "pay_test_1",
        razorpaySignature: "0".repeat(sig.length),
      },
      validTestCfg
    ),
    false
  );
  assert.equal(
    verifyRazorpaySignature(
      {
        razorpayOrderId: "order_test_1",
        razorpayPaymentId: "pay_tampered",
        razorpaySignature: sig,
      },
      validTestCfg
    ),
    false
  );
});

test("scoped with stubbed Mongoose persistence: register, login cookie, wishlist, cart, and order routes work end-to-end", async () => {
  const usersStore = [];
  const wishlistsStore = [];
  const cartsStore = [];
  const ordersStore = [];

  const original = {
    readyDescriptor: Object.getOwnPropertyDescriptor(mongoose.connection, "readyState"),
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    wishFindOne: Wishlist.findOne,
    wishCreate: Wishlist.create,
    cartFindOne: Cart.findOne,
    cartCreate: Cart.create,
    orderFind: Order.find,
    orderFindOne: Order.findOne,
    orderCreate: Order.create,
  };

  const makeSaveable = (obj) => {
    obj.save = async () => obj;
    return obj;
  };

  Object.defineProperty(mongoose.connection, "readyState", {
    configurable: true,
    get: () => 1,
  });

  const makeAddressesArray = (initial = []) => {
    const arr = [...initial];
    const attachSubdocHelpers = (item) => {
      item.deleteOne = () => {
        const idx = arr.findIndex((entry) => String(entry._id) === String(item._id));
        if (idx >= 0) arr.splice(idx, 1);
      };
      return item;
    };
    const rawPush = arr.push.bind(arr);
    arr.push = (...items) =>
      rawPush(
        ...items.map((item) =>
          attachSubdocHelpers({ _id: new mongoose.Types.ObjectId(), ...item })
        )
      );
    arr.id = (id) => arr.find((item) => String(item._id) === String(id)) || null;
    return arr;
  };

  User.findOne = (query) => {
    const match = usersStore.find((u) => u.email === query.email) || null;
    const result = {
      select: async () => match,
      then: (resolve, reject) => Promise.resolve(match).then(resolve, reject),
    };
    return result;
  };
  User.findById = async (id) => usersStore.find((u) => String(u._id) === String(id)) || null;
  User.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      name: data.name || "",
      phone: data.phone || "",
      addresses: makeAddressesArray(data.addresses || []),
      ...data,
    });
    usersStore.push(doc);
    return doc;
  };

  Wishlist.findOne = async (query) =>
    wishlistsStore.find((w) => String(w.user) === String(query.user)) || null;
  Wishlist.create = async (data) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...data });
    wishlistsStore.push(doc);
    return doc;
  };

  Cart.findOne = async (query) =>
    cartsStore.find((c) => String(c.user) === String(query.user)) || null;
  Cart.create = async (data) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...data });
    cartsStore.push(doc);
    return doc;
  };

  Order.find = (query) => ({
    sort: async () =>
      ordersStore.filter((o) => String(o.user) === String(query.user)).reverse(),
  });
  Order.findOne = async (query) =>
    ordersStore.find((o) =>
      Object.entries(query).every(([key, value]) => String(o[key] ?? "") === String(value ?? ""))
    ) || null;
  Order.create = async (data) => {
    const now = new Date();
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      createdAt: now,
      updatedAt: now,
      trackingCode: "",
      courier: "",
      trackingUrl: "",
      statusHistory: [],
      ...data,
    });
    ordersStore.push(doc);
    return doc;
  };

  try {
    await withServer(async (baseUrl) => {
      // /api/health reports dbConnected: true when Mongoose readyState === 1
      const connectedHealth = await fetch(`${baseUrl}/api/health`);
      assert.equal(connectedHealth.status, 200);
      const connectedHealthJson = await connectedHealth.json();
      assert.equal(connectedHealthJson.dbConnected, true);

      // Unauthenticated requests to protected routes return 401
      const unauthCart = await fetch(`${baseUrl}/api/cart`);
      assert.equal(unauthCart.status, 401);
      const unauthAddr = await fetch(`${baseUrl}/api/addresses`);
      assert.equal(unauthAddr.status, 401);

      // Register creates hashed password + sets HttpOnly vv_token cookie
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nandhitha.test@example.com", password: "TestPassword123" }),
      });
      assert.equal(regRes.status, 201);
      const setCookieHeader = regRes.headers.get("set-cookie") || "";
      assert.match(setCookieHeader, new RegExp(`${AUTH_COOKIE_NAME}=`));
      assert.match(setCookieHeader, /HttpOnly/i);
      let cookiePair = setCookieHeader.split(";")[0];

      // Password is stored hashed, never plain text
      assert.equal(usersStore.length, 1);
      assert.notEqual(usersStore[0].passwordHash, "TestPassword123");

      // Wrong password rejected; valid password login returns 200 + vv_token cookie
      const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nandhitha.test@example.com", password: "WrongPassword123" }),
      });
      assert.equal(badLogin.status, 401);

      const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nandhitha.test@example.com", password: "TestPassword123" }),
      });
      assert.equal(goodLogin.status, 200);
      cookiePair = (goodLogin.headers.get("set-cookie") || "").split(";")[0] || cookiePair;

      // Address management CRUD + default selection
      const addr1Res = await fetch(`${baseUrl}/api/addresses`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          fullName: "Nandhitha",
          phone: "9876543210",
          houseBuilding: "No. 58, Thillai Illam",
          street: "Thirumanilayur Agraharam",
          city: "Karur",
          district: "Karur",
          state: "Tamil Nadu",
          pincode: "639001",
          isDefault: false,
        }),
      });
      assert.equal(addr1Res.status, 201);
      const addr1Json = await addr1Res.json();
      assert.equal(addr1Json.address.isDefault, true);

      const addr2Res = await fetch(`${baseUrl}/api/addresses`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          fullName: "Abishek V",
          phone: "9876501234",
          houseBuilding: "Plot 12, Pavilion Square",
          street: "Kovai Main Road",
          city: "Karur",
          district: "Karur",
          state: "Tamil Nadu",
          pincode: "639002",
          isDefault: true,
        }),
      });
      assert.equal(addr2Res.status, 201);
      const addr2Json = await addr2Res.json();
      assert.equal(addr2Json.addresses.length, 2);
      assert.equal(addr2Json.addresses[0].id, addr2Json.address.id);
      assert.equal(addr2Json.addresses[0].isDefault, true);

      const editAddrRes = await fetch(`${baseUrl}/api/addresses/${addr1Json.address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          fullName: "Nandhitha Nagarajan",
          phone: "9876543210",
          houseBuilding: "No. 58, Thillai Illam",
          street: "Thirumanilayur Agraharam",
          city: "Karur",
          district: "Karur",
          state: "Tamil Nadu",
          pincode: "639001",
          isDefault: false,
        }),
      });
      assert.equal(editAddrRes.status, 200);
      const editAddrJson = await editAddrRes.json();
      assert.equal(editAddrJson.address.fullName, "Nandhitha Nagarajan");

      const defaultRes = await fetch(`${baseUrl}/api/addresses/${addr1Json.address.id}/default`, {
        method: "PATCH",
        headers: { Cookie: cookiePair },
      });
      assert.equal(defaultRes.status, 200);
      const defaultJson = await defaultRes.json();
      assert.equal(defaultJson.addresses[0].id, addr1Json.address.id);
      assert.equal(defaultJson.addresses[0].isDefault, true);

      const delRes = await fetch(`${baseUrl}/api/addresses/${addr1Json.address.id}`, {
        method: "DELETE",
        headers: { Cookie: cookiePair },
      });
      assert.equal(delRes.status, 200);
      const delJson = await delRes.json();
      assert.equal(delJson.addresses.length, 1);
      assert.equal(delJson.addresses[0].isDefault, true);

      // Authenticated /me returns sanitized user (no passwordHash)
      const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookiePair } });
      assert.equal(meRes.status, 200);
      const meJson = await meRes.json();
      assert.equal(meJson.user.email, "nandhitha.test@example.com");
      assert.equal(meJson.user.passwordHash, undefined);

      // Toggle wishlist & move to cart
      const wishRes = await fetch(`${baseUrl}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ productId: "VV-SAMPLE-001", size: "M", color: "Placeholder Shade A" }),
      });
      assert.equal(wishRes.status, 200);
      const wishJson = await wishRes.json();
      assert.equal(wishJson.added, true);
      assert.equal(wishJson.items.length, 1);

      const moveRes = await fetch(`${baseUrl}/api/cart/move-from-wishlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          productId: "VV-SAMPLE-001",
          savedSize: "M",
          size: "M",
          color: "Placeholder Shade A",
        }),
      });
      assert.equal(moveRes.status, 200);
      const moveJson = await moveRes.json();
      assert.equal(moveJson.items.length, 1);
      assert.equal(moveJson.wishlistItems.length, 0);
      assert.equal(moveJson.summary.subtotal, 1299);
      assert.equal(moveJson.summary.shipping, 0);

      // Place order with extended address fields & saveAddress
      const orderRes = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          paymentMethod: "cod",
          saveAddress: true,
          customer: {
            name: "Nandhitha",
            email: "nandhitha.test@example.com",
            phone: "9876543210",
            houseBuilding: "No. 58, Thillai Illam",
            street: "Thirumanilayur Agraharam",
            city: "Karur",
            district: "Karur",
            state: "Tamil Nadu",
            pincode: "639001",
          },
        }),
      });
      assert.equal(orderRes.status, 201);
      const orderJson = await orderRes.json();
      assert.match(orderJson.order.orderNumber, /^VV-/);
      assert.equal(orderJson.order.total, 1299);
      assert.equal(orderJson.order.customer.district, "Karur");
      assert.equal(usersStore[0].addresses.length, 2);

      // Cart cleared after order
      const cartAfterRes = await fetch(`${baseUrl}/api/cart`, { headers: { Cookie: cookiePair } });
      const cartAfterJson = await cartAfterRes.json();
      assert.equal(cartAfterJson.items.length, 0);

      // Logout clears cookie
      const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });
      assert.equal(logoutRes.status, 200);
      assert.match(logoutRes.headers.get("set-cookie") || "", new RegExp(`${AUTH_COOKIE_NAME}=;`));
    });
  } finally {
    if (original.readyDescriptor) {
      Object.defineProperty(mongoose.connection, "readyState", original.readyDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findOne = original.userFindOne;
    User.findById = original.userFindById;
    User.create = original.userCreate;
    Wishlist.findOne = original.wishFindOne;
    Wishlist.create = original.wishCreate;
    Cart.findOne = original.cartFindOne;
    Cart.create = original.cartCreate;
    Order.find = original.orderFind;
    Order.findOne = original.orderFindOne;
    Order.create = original.orderCreate;
  }
});

test("scoped with stubbed Mongoose & Razorpay gateway: order creation, duplicate prevention, failure/cancel, and HMAC verification work", async () => {
  const usersStore = [];
  const cartsStore = [];
  const ordersStore = [];
  let rzpOrderCounter = 0;

  const original = {
    readyDescriptor: Object.getOwnPropertyDescriptor(mongoose.connection, "readyState"),
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    cartFindOne: Cart.findOne,
    cartCreate: Cart.create,
    orderFind: Order.find,
    orderFindOne: Order.findOne,
    orderCreate: Order.create,
    rzpKeyId: env.razorpayKeyId,
    rzpKeySecret: env.razorpayKeySecret,
    rzpMode: env.razorpayMode,
  };

  const makeSaveable = (obj) => {
    obj.save = async () => obj;
    return obj;
  };
  const makeAddressesArray = () => {
    const arr = [];
    const rawPush = arr.push.bind(arr);
    arr.push = (...items) => rawPush(...items.map((item) => ({ _id: new mongoose.Types.ObjectId(), ...item })));
    return arr;
  };

  Object.defineProperty(mongoose.connection, "readyState", {
    configurable: true,
    get: () => 1,
  });

  env.razorpayMode = "test";
  env.razorpayKeyId = "rzp_test_mock_key_id_123";
  env.razorpayKeySecret = "mock_razorpay_test_secret_456";

  setRazorpayFetchForTest(async (url, opts) => {
    assert.equal(url, "https://api.razorpay.com/v1/orders");
    const parsed = JSON.parse(opts.body);
    rzpOrderCounter += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        id: `order_rzp_mock_${rzpOrderCounter}`,
        amount: parsed.amount,
        currency: parsed.currency,
        receipt: parsed.receipt,
        status: "created",
      }),
    };
  });

  User.findOne = (query) => {
    const match = usersStore.find((u) => u.email === query.email) || null;
    return { select: async () => match, then: (resolve, reject) => Promise.resolve(match).then(resolve, reject) };
  };
  User.findById = async (id) => usersStore.find((u) => String(u._id) === String(id)) || null;
  User.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      name: "",
      phone: "",
      addresses: makeAddressesArray(),
      ...data,
    });
    usersStore.push(doc);
    return doc;
  };
  Cart.findOne = async (q) => cartsStore.find((c) => String(c.user) === String(q.user)) || null;
  Cart.create = async (data) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...data });
    cartsStore.push(doc);
    return doc;
  };
  Order.find = (q) => ({ sort: async () => ordersStore.filter((o) => String(o.user) === String(q.user)).reverse() });
  Order.findOne = async (query) =>
    ordersStore.find((o) =>
      Object.entries(query).every(([key, value]) => String(o[key] ?? "") === String(value ?? ""))
    ) || null;
  Order.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      statusHistory: [],
      ...data,
    });
    ordersStore.push(doc);
    return doc;
  };

  try {
    await withServer(async (baseUrl) => {
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "rzpbuyer@example.com", password: "StrongPassword123" }),
      });
      const cookiePair = (regRes.headers.get("set-cookie") || "").split(";")[0];

      await fetch(`${baseUrl}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ productId: "VV-SAMPLE-001", size: "M", color: "Placeholder Shade A", quantity: 1 }),
      });

      const cfgRes = await fetch(`${baseUrl}/api/payments/razorpay/config`);
      const cfgJson = await cfgRes.json();
      assert.equal(cfgJson.configured, true);
      assert.equal(cfgJson.keyId, "rzp_test_mock_key_id_123");
      assert.equal(JSON.stringify(cfgJson).includes("mock_razorpay_test_secret_456"), false);

      const customerPayload = {
        name: "Rzp Buyer",
        email: "rzpbuyer@example.com",
        phone: "9876543210",
        houseBuilding: "No. 58, Thillai Illam",
        street: "Thirumanilayur Agraharam",
        city: "Karur",
        district: "Karur",
        state: "Tamil Nadu",
        pincode: "639001",
      };

      // Initialize Razorpay order #1
      const init1 = await fetch(`${baseUrl}/api/payments/razorpay/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ customer: customerPayload, saveAddress: true }),
      });
      assert.equal(init1.status, 201);
      const init1Json = await init1.json();
      assert.equal(init1Json.razorpayOrder.id, "order_rzp_mock_1");
      assert.equal(init1Json.razorpayOrder.amount, 129900);
      assert.equal(ordersStore[0].paymentStatus, "Pending");

      // Duplicate init with same cart/address reuses pending order without creating another order
      const initDup = await fetch(`${baseUrl}/api/payments/razorpay/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ customer: customerPayload, saveAddress: true }),
      });
      assert.equal(initDup.status, 200);
      const initDupJson = await initDup.json();
      assert.equal(initDupJson.reused, true);
      assert.equal(ordersStore.length, 1);

      // Cancel keeps cart intact & sets Cancelled
      const cancelRes = await fetch(`${baseUrl}/api/payments/razorpay/failure`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          razorpay_order_id: "order_rzp_mock_1",
          status: "Cancelled",
          reason: "Closed checkout",
        }),
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(ordersStore[0].paymentStatus, "Cancelled");
      assert.equal(cartsStore[0].items.length, 1);

      // Retry creates new Razorpay order #2
      const init2 = await fetch(`${baseUrl}/api/payments/razorpay/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ customer: customerPayload, saveAddress: true }),
      });
      assert.equal(init2.status, 201);
      const init2Json = await init2.json();
      assert.equal(init2Json.razorpayOrder.id, "order_rzp_mock_2");

      // Bad signature is rejected (400), does not mark Paid or clear cart
      const badVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          razorpay_order_id: "order_rzp_mock_2",
          razorpay_payment_id: "pay_mock_999",
          razorpay_signature: "invalid_signature",
        }),
      });
      assert.equal(badVerify.status, 400);
      assert.equal(ordersStore[1].paymentStatus, "Failed");
      assert.equal(cartsStore[0].items.length, 1);

      // Valid HMAC SHA256 signature confirms order, stores IDs, saves address, clears cart
      const validSig = crypto
        .createHmac("sha256", env.razorpayKeySecret)
        .update("order_rzp_mock_2|pay_mock_valid_1")
        .digest("hex");
      const goodVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          razorpay_order_id: "order_rzp_mock_2",
          razorpay_payment_id: "pay_mock_valid_1",
          razorpay_signature: validSig,
          saveAddress: true,
        }),
      });
      assert.equal(goodVerify.status, 200);
      const goodJson = await goodVerify.json();
      assert.equal(goodJson.order.paymentStatus, "Paid");
      assert.equal(goodJson.order.status, "Confirmed");
      assert.equal(goodJson.order.razorpayPaymentId, "pay_mock_valid_1");
      assert.equal(cartsStore[0].items.length, 0);
      assert.equal(usersStore[0].addresses.length, 1);

      // Duplicate verify on already-paid order is rejected (409)
      const dupVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          razorpay_order_id: "order_rzp_mock_2",
          razorpay_payment_id: "pay_mock_valid_1",
          razorpay_signature: validSig,
        }),
      });
      assert.equal(dupVerify.status, 409);
    });
  } finally {
    setRazorpayFetchForTest(null);
    env.razorpayKeyId = original.rzpKeyId;
    env.razorpayKeySecret = original.rzpKeySecret;
    env.razorpayMode = original.rzpMode;
    if (original.readyDescriptor) {
      Object.defineProperty(mongoose.connection, "readyState", original.readyDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findOne = original.userFindOne;
    User.findById = original.userFindById;
    User.create = original.userCreate;
    Cart.findOne = original.cartFindOne;
    Cart.create = original.cartCreate;
    Order.find = original.orderFind;
    Order.findOne = original.orderFindOne;
    Order.create = original.orderCreate;
  }
});

test("scoped with stubbed Mongoose persistence: RBAC admin routes, order isolation, cancellation eligibility, and status history work", async () => {
  const usersStore = [];
  const cartsStore = [];
  const ordersStore = [];

  const original = {
    readyDescriptor: Object.getOwnPropertyDescriptor(mongoose.connection, "readyState"),
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    cartFindOne: Cart.findOne,
    cartCreate: Cart.create,
    orderFind: Order.find,
    orderFindOne: Order.findOne,
    orderCreate: Order.create,
    adminEmails: env.adminEmails,
  };

  const makeSaveable = (obj) => {
    obj.save = async () => obj;
    return obj;
  };
  const makeAddressesArray = () => {
    const arr = [];
    const rawPush = arr.push.bind(arr);
    arr.push = (...items) => rawPush(...items.map((item) => ({ _id: new mongoose.Types.ObjectId(), ...item })));
    return arr;
  };

  Object.defineProperty(mongoose.connection, "readyState", {
    configurable: true,
    get: () => 1,
  });
  env.adminEmails = ["admin@vedhavarnika.test"];

  User.findOne = (query) => {
    const match = usersStore.find((u) => u.email === query.email) || null;
    return { select: async () => match, then: (resolve, reject) => Promise.resolve(match).then(resolve, reject) };
  };
  User.findById = async (id) => usersStore.find((u) => String(u._id) === String(id)) || null;
  User.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      name: "",
      phone: "",
      role: "customer",
      addresses: makeAddressesArray(),
      ...data,
    });
    usersStore.push(doc);
    return doc;
  };
  Cart.findOne = async (q) => cartsStore.find((c) => String(c.user) === String(q.user)) || null;
  Cart.create = async (data) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...data });
    cartsStore.push(doc);
    return doc;
  };
  Order.find = (q = {}) => ({
    sort: async () =>
      ordersStore
        .filter((o) =>
          Object.entries(q).every(([key, val]) => String(o[key] ?? "") === String(val ?? ""))
        )
        .reverse(),
  });
  Order.findOne = async (query) =>
    ordersStore.find((o) =>
      Object.entries(query).every(([key, val]) => String(o[key] ?? "") === String(val ?? ""))
    ) || null;
  Order.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      statusHistory: [],
      ...data,
    });
    ordersStore.push(doc);
    return doc;
  };

  try {
    await withServer(async (baseUrl) => {
      // Customer attempts mass-assignment role:"admin" on register -> stays "customer"
      const custAReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "customera@example.com",
          password: "Password1234",
          role: "admin",
        }),
      });
      assert.equal(custAReg.status, 201);
      const custAJson = await custAReg.json();
      assert.equal(custAJson.user.role, "customer");
      const custACookie = (custAReg.headers.get("set-cookie") || "").split(";")[0];

      // Customer A blocked from admin routes (403)
      const custAdminRes = await fetch(`${baseUrl}/api/admin/orders`, {
        headers: { Cookie: custACookie },
      });
      assert.equal(custAdminRes.status, 403);

      // Customer A places Order 1 & Order 2
      const addCart = async () =>
        fetch(`${baseUrl}/api/cart/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: custACookie },
          body: JSON.stringify({ productId: "VV-SAMPLE-001", size: "M", color: "Placeholder Shade A", quantity: 1 }),
        });

      const baseCustomer = {
        name: "Customer A",
        email: "customera@example.com",
        phone: "9876543210",
        houseBuilding: "No. 58",
        street: "Agraharam",
        city: "Karur",
        district: "Karur",
        state: "Tamil Nadu",
        pincode: "639001",
      };

      await addCart();
      const o1Res = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custACookie },
        body: JSON.stringify({ customer: baseCustomer, paymentMethod: "cod" }),
      });
      const o1 = (await o1Res.json()).order;
      assert.equal(o1.status, "Pending");
      assert.equal(o1.canCancel, true);
      assert.ok(o1.items[0].image);

      await addCart();
      const o2Res = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custACookie },
        body: JSON.stringify({ customer: baseCustomer, paymentMethod: "cod" }),
      });
      const o2 = (await o2Res.json()).order;

      // Customer B cannot read or cancel Customer A's order (404)
      const custBReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "customerb@example.com", password: "Password1234" }),
      });
      const custBCookie = (custBReg.headers.get("set-cookie") || "").split(";")[0];

      assert.equal(
        (await fetch(`${baseUrl}/api/orders/${o1.orderNumber}`, { headers: { Cookie: custBCookie } })).status,
        404
      );
      assert.equal(
        (
          await fetch(`${baseUrl}/api/orders/${o1.orderNumber}/cancel`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: custBCookie },
            body: JSON.stringify({ reason: "Unauthorized attempt" }),
          })
        ).status,
        404
      );

      // Customer A cancels Pending Order 1 -> allowed
      const cancelOk = await fetch(`${baseUrl}/api/orders/${o1.orderNumber}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custACookie },
        body: JSON.stringify({ reason: "Changed mind" }),
      });
      assert.equal(cancelOk.status, 200);
      const cancelOkJson = await cancelOk.json();
      assert.equal(cancelOkJson.order.status, "Cancelled");
      assert.equal(cancelOkJson.order.paymentStatus, "Cancelled");
      assert.equal(cancelOkJson.order.canCancel, false);

      // Register configured admin
      const adminReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "admin@vedhavarnika.test", password: "AdminPassword123" }),
      });
      assert.equal(adminReg.status, 201);
      const adminJson = await adminReg.json();
      assert.equal(adminJson.user.role, "admin");
      const adminCookie = (adminReg.headers.get("set-cookie") || "").split(";")[0];

      // Admin searches and updates Order 2 -> Confirmed -> Processing -> Shipped
      const adminListRes = await fetch(`${baseUrl}/api/admin/orders?q=${encodeURIComponent(o2.orderNumber)}`, {
        headers: { Cookie: adminCookie },
      });
      assert.equal(adminListRes.status, 200);
      const adminListJson = await adminListRes.json();
      assert.equal(adminListJson.orders.length, 1);

      const shipRes = await fetch(`${baseUrl}/api/admin/orders/${o2.orderNumber}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          status: "Shipped",
          courier: "DTDC",
          trackingCode: "DTDC998877",
          trackingUrl: "https://track.example.com/DTDC998877",
          note: "Dispatched from Karur",
        }),
      });
      assert.equal(shipRes.status, 200);
      const shipJson = await shipRes.json();
      assert.equal(shipJson.order.status, "Shipped");
      assert.equal(shipJson.order.courier, "DTDC");
      assert.equal(shipJson.order.canCancel, false);
      assert.ok(shipJson.order.statusHistory.some((h) => h.status === "Shipped" && h.note === "Dispatched from Karur"));

      // Customer A can NO LONGER cancel Shipped Order 2 (400 CANCELLATION_NOT_ELIGIBLE)
      const cancelShipped = await fetch(`${baseUrl}/api/orders/${o2.orderNumber}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custACookie },
        body: JSON.stringify({ reason: "Too late" }),
      });
      assert.equal(cancelShipped.status, 400);

      // Admin cannot manually mark an unverified Razorpay order Paid
      ordersStore.push(
        makeSaveable({
          _id: new mongoose.Types.ObjectId(),
          orderNumber: "VV-UNVERIFIED-RZP",
          user: usersStore[0]._id,
          customer: baseCustomer,
          items: o1.items,
          subtotal: 1299,
          shipping: 0,
          total: 1299,
          status: "Pending",
          paymentMethod: "Razorpay",
          paymentStatus: "Pending",
          razorpayOrderId: "order_unverified",
          paymentVerifiedAt: null,
          statusHistory: [{ status: "Pending", timestamp: new Date(), note: "Awaiting payment" }],
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      );
      const fakePaidRes = await fetch(`${baseUrl}/api/admin/orders/VV-UNVERIFIED-RZP/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ status: "Confirmed", paymentStatus: "Paid" }),
      });
      assert.equal(fakePaidRes.status, 400);
    });
  } finally {
    env.adminEmails = original.adminEmails;
    if (original.readyDescriptor) {
      Object.defineProperty(mongoose.connection, "readyState", original.readyDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findOne = original.userFindOne;
    User.findById = original.userFindById;
    User.create = original.userCreate;
    Cart.findOne = original.cartFindOne;
    Cart.create = original.cartCreate;
    Order.find = original.orderFind;
    Order.findOne = original.orderFindOne;
    Order.create = original.orderCreate;
  }
});

test("10. Unmocked SMTP email configuration helper validation and reset token schema privacy", () => {
  assert.equal(isPlaceholderSmtpValue(""), true);
  assert.equal(isPlaceholderSmtpValue("your_gmail_app_password"), true);
  assert.equal(isPlaceholderSmtpValue("your_16_char_gmail_app_password"), true);
  assert.equal(isPlaceholderSmtpValue("your-email@gmail.com"), true);
  assert.equal(isPlaceholderSmtpValue("your_sender_email@gmail.com"), true);
  assert.equal(isPlaceholderSmtpValue("smtp.gmail.com"), false);

  const unconfigured = getSmtpConfigStatus({
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: "your-email@gmail.com",
    smtpPass: "your_gmail_app_password",
    smtpFrom: "",
  });
  assert.equal(unconfigured.configured, false);
  assert.equal(
    getSmtpConfigStatus({
      smtpHost: "smtp.gmail.com",
      smtpPort: 587,
      smtpSecure: false,
      smtpUser: "your_sender_email@gmail.com",
      smtpPass: "your_16_char_gmail_app_password",
      smtpFrom: "",
    }).configured,
    false
  );

  const configured = getSmtpConfigStatus({
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: "store@example.com",
    smtpPass: "abcd efgh ijkl mnop",
    smtpFrom: "Vedha Varnika <store@example.com>",
  });
  assert.equal(configured.configured, true);
  assert.equal(configured.port, 587);
  assert.equal(configured.from, "Vedha Varnika <store@example.com>");

  assert.equal(User.schema.path("resetPasswordTokenHash").options.select, false);
  assert.equal(User.schema.path("resetPasswordExpiresAt").options.select, false);
});

test("11. Scoped SMTP flow sends registration, order confirmation (COD & Razorpay), and reset-password emails", async () => {
  const original = {
    smtpHost: env.smtpHost,
    smtpPort: env.smtpPort,
    smtpSecure: env.smtpSecure,
    smtpUser: env.smtpUser,
    smtpPass: env.smtpPass,
    smtpFrom: env.smtpFrom,
    razorpayKeyId: env.razorpayKeyId,
    razorpayKeySecret: env.razorpayKeySecret,
    readyDescriptor: Object.getOwnPropertyDescriptor(mongoose.connection, "readyState"),
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    cartFindOne: Cart.findOne,
    cartCreate: Cart.create,
    orderFind: Order.find,
    orderFindOne: Order.findOne,
    orderCreate: Order.create,
  };

  const sentEmails = [];
  const usersStore = [];
  const cartsStore = [];
  const ordersStore = [];
  let rzpOrderCounter = 0;

  const makeSaveable = (doc) => {
    doc.save = async () => doc;
    return doc;
  };
  const makeAddressesArray = () => {
    const arr = [];
    const rawPush = arr.push.bind(arr);
    arr.push = (...items) => rawPush(...items.map((item) => ({ _id: new mongoose.Types.ObjectId(), ...item })));
    return arr;
  };

  Object.defineProperty(mongoose.connection, "readyState", {
    configurable: true,
    get: () => 1,
  });

  User.findOne = (query = {}) => {
    const match =
      usersStore.find((u) => {
        if (query.email !== undefined && u.email !== query.email) return false;
        if (query.resetPasswordTokenHash !== undefined && u.resetPasswordTokenHash !== query.resetPasswordTokenHash) {
          return false;
        }
        if (query.resetPasswordExpiresAt?.$gt) {
          if (!u.resetPasswordExpiresAt || new Date(u.resetPasswordExpiresAt) <= new Date(query.resetPasswordExpiresAt.$gt)) {
            return false;
          }
        }
        return true;
      }) || null;
    return { select: async () => match, then: (resolve, reject) => Promise.resolve(match).then(resolve, reject) };
  };
  User.findById = async (id) => usersStore.find((u) => String(u._id) === String(id)) || null;
  User.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      name: "",
      phone: "",
      role: "customer",
      addresses: makeAddressesArray(),
      ...data,
    });
    usersStore.push(doc);
    return doc;
  };
  Cart.findOne = async (q) => cartsStore.find((c) => String(c.user) === String(q.user)) || null;
  Cart.create = async (data) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...data });
    cartsStore.push(doc);
    return doc;
  };
  Order.find = (q = {}) => ({
    sort: async () =>
      ordersStore
        .filter((o) => Object.entries(q).every(([key, val]) => String(o[key] ?? "") === String(val ?? "")))
        .reverse(),
  });
  Order.findOne = async (query = {}) =>
    ordersStore.find((o) =>
      Object.entries(query).every(([key, val]) => String(o[key] ?? "") === String(val ?? ""))
    ) || null;
  Order.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      statusHistory: [],
      ...data,
    });
    ordersStore.push(doc);
    return doc;
  };

  setMailTransportForTest({
    sendMail: async (payload) => {
      sentEmails.push(payload);
      return { messageId: `mock-msg-${sentEmails.length}` };
    },
  });
  setRazorpayFetchForTest(async () => {
    rzpOrderCounter += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        id: `order_rzp_email_${rzpOrderCounter}`,
        amount: 129900,
        currency: "INR",
        status: "created",
      }),
    };
  });

  try {
    await withServer(async (baseUrl) => {
      // Unconfigured SMTP returns emailConfigured: false without leaking reset tokens or breaking flow
      env.smtpHost = "";
      env.smtpUser = "";
      env.smtpPass = "";

      const uncfgForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "buyer@example.com" }),
      });
      assert.equal(uncfgForgot.status, 200);
      const uncfgForgotJson = await uncfgForgot.json();
      assert.equal(uncfgForgotJson.emailConfigured, false);
      assert.equal(sentEmails.length, 0);

      // Configure SMTP + Razorpay test credentials in memory
      env.smtpHost = "smtp.gmail.com";
      env.smtpPort = 587;
      env.smtpSecure = false;
      env.smtpUser = "vedhavarnika.test@gmail.com";
      env.smtpPass = "mock_app_password_16ch";
      env.smtpFrom = "Vedha Varnika <vedhavarnika.test@gmail.com>";
      env.razorpayKeyId = "rzp_test_mock_key_id_123";
      env.razorpayKeySecret = "mock_razorpay_test_secret_456";

      // 1. Registration triggers confirmation email
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "buyer@example.com", password: "Password1234" }),
      });
      assert.equal(regRes.status, 201);
      const regJson = await regRes.json();
      assert.equal(regJson.emailSent, true);
      assert.equal(sentEmails.length, 1);
      assert.equal(sentEmails[0].to, "buyer@example.com");
      assert.match(sentEmails[0].subject, /Welcome to Vedha Varnika/i);
      const cookiePair = (regRes.headers.get("set-cookie") || "").split(";")[0];

      // 2. Forgot password hashes token in DB & emails reset link -> reset-password updates password
      const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "buyer@example.com" }),
      });
      assert.equal(forgotRes.status, 200);
      const forgotJson = await forgotRes.json();
      assert.equal(forgotJson.emailConfigured, true);
      assert.equal(sentEmails.length, 2);
      const resetMail = sentEmails[1];
      assert.equal(resetMail.to, "buyer@example.com");
      const tokenMatch = resetMail.text.match(/resetToken=([a-f0-9]+)/i);
      assert.ok(tokenMatch && tokenMatch[1], "Expected resetToken link in reset email");
      const rawToken = tokenMatch[1];
      const expectedHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      assert.equal(usersStore[0].resetPasswordTokenHash, expectedHash);
      assert.notEqual(usersStore[0].resetPasswordTokenHash, rawToken);

      const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rawToken, password: "NewPassword5678" }),
      });
      assert.equal(resetRes.status, 200);
      assert.equal(usersStore[0].resetPasswordTokenHash, "");
      assert.equal(usersStore[0].resetPasswordExpiresAt, null);

      // Reusing spent reset token is rejected
      const reuseRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rawToken, password: "AnotherPassword1" }),
      });
      assert.equal(reuseRes.status, 400);

      // Login succeeds with updated password
      const newLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "buyer@example.com", password: "NewPassword5678" }),
      });
      assert.equal(newLogin.status, 200);

      // 3. COD checkout sends order confirmation email
      const customerPayload = {
        name: "Mail Buyer",
        email: "buyer@example.com",
        phone: "9876543210",
        houseBuilding: "No. 58, Thillai Illam",
        street: "Thirumanilayur Agraharam",
        city: "Karur",
        district: "Karur",
        state: "Tamil Nadu",
        pincode: "639001",
      };
      await fetch(`${baseUrl}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ productId: "VV-SAMPLE-001", size: "M", color: "Placeholder Shade A", quantity: 1 }),
      });
      const codOrderRes = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ customer: customerPayload, paymentMethod: "Cash on Delivery" }),
      });
      assert.equal(codOrderRes.status, 201);
      const codOrderJson = await codOrderRes.json();
      assert.equal(codOrderJson.emailSent, true);
      assert.equal(sentEmails.length, 3);
      assert.ok(sentEmails[2].subject.includes(codOrderJson.order.orderNumber));

      // 4. Verified Razorpay payment sends order confirmation email
      await fetch(`${baseUrl}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ productId: "VV-SAMPLE-001", size: "L", color: "Placeholder Shade A", quantity: 1 }),
      });
      const rzpInit = await fetch(`${baseUrl}/api/payments/razorpay/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({ customer: customerPayload }),
      });
      assert.equal(rzpInit.status, 201);
      const rzpInitJson = await rzpInit.json();
      const payId = "pay_email_test_001";
      const sig = crypto
        .createHmac("sha256", env.razorpayKeySecret)
        .update(`${rzpInitJson.razorpayOrder.id}|${payId}`)
        .digest("hex");
      const rzpVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookiePair },
        body: JSON.stringify({
          razorpay_order_id: rzpInitJson.razorpayOrder.id,
          razorpay_payment_id: payId,
          razorpay_signature: sig,
        }),
      });
      assert.equal(rzpVerify.status, 200);
      const rzpVerifyJson = await rzpVerify.json();
      assert.equal(rzpVerifyJson.emailSent, true);
      assert.equal(sentEmails.length, 4);
      assert.ok(sentEmails[3].subject.includes(rzpVerifyJson.order.orderNumber));

      // 5. Rejected SMTP auth surfaces an explicit 502 error on forgot-password instead of generic 500
      setMailTransportForTest({
        sendMail: async () => {
          throw new Error("Invalid login: 535-5.7.8 Username and Password not accepted");
        },
      });
      const rejectedForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "buyer@example.com" }),
      });
      assert.equal(rejectedForgot.status, 502);
      const rejectedForgotJson = await rejectedForgot.json();
      assert.equal(rejectedForgotJson.code, "EMAIL_DELIVERY_FAILED");
      assert.match(rejectedForgotJson.message, /Gmail rejected SMTP_USER or SMTP_PASS/i);
    });
  } finally {
    setMailTransportForTest(null);
    setRazorpayFetchForTest(null);
    env.smtpHost = original.smtpHost;
    env.smtpPort = original.smtpPort;
    env.smtpSecure = original.smtpSecure;
    env.smtpUser = original.smtpUser;
    env.smtpPass = original.smtpPass;
    env.smtpFrom = original.smtpFrom;
    env.razorpayKeyId = original.razorpayKeyId;
    env.razorpayKeySecret = original.razorpayKeySecret;
    if (original.readyDescriptor) {
      Object.defineProperty(mongoose.connection, "readyState", original.readyDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findOne = original.userFindOne;
    User.findById = original.userFindById;
    User.create = original.userCreate;
    Cart.findOne = original.cartFindOne;
    Cart.create = original.cartCreate;
    Order.find = original.orderFind;
    Order.findOne = original.orderFindOne;
    Order.create = original.orderCreate;
  }
});

test("12. Scoped real-time Product CRUD, atomic stock decrement/restore, Enquiry persistence, and verified Reviews work", async () => {
  const original = {
    adminEmails: env.adminEmails,
    smtpHost: env.smtpHost,
    smtpUser: env.smtpUser,
    smtpPass: env.smtpPass,
    readyDescriptor: Object.getOwnPropertyDescriptor(mongoose.connection, "readyState"),
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    cartFindOne: Cart.findOne,
    cartCreate: Cart.create,
    orderFind: Order.find,
    orderFindOne: Order.findOne,
    orderCreate: Order.create,
    productFind: Product.find,
    productFindOne: Product.findOne,
    productCreate: Product.create,
    productCountDocuments: Product.countDocuments,
    productFindOneAndUpdate: Product.findOneAndUpdate,
    productFindOneAndDelete: Product.findOneAndDelete,
    enquiryFind: Enquiry.find,
    enquiryFindById: Enquiry.findById,
    enquiryCreate: Enquiry.create,
    reviewFind: Review.find,
    reviewFindOne: Review.findOne,
    reviewCreate: Review.create,
  };

  const usersStore = [];
  const cartsStore = [];
  const ordersStore = [];
  const productsStore = [];
  const enquiriesStore = [];
  const reviewsStore = [];
  const sentEmails = [];

  const makeSaveable = (doc) => {
    doc.save = async () => doc;
    return doc;
  };
  const makeAddressesArray = () => {
    const arr = [];
    const rawPush = arr.push.bind(arr);
    arr.push = (...items) => rawPush(...items.map((item) => ({ _id: new mongoose.Types.ObjectId(), ...item })));
    return arr;
  };

  Object.defineProperty(mongoose.connection, "readyState", { configurable: true, get: () => 1 });
  env.adminEmails = ["admin@vedhavarnika.test"];
  env.smtpHost = "smtp.gmail.com";
  env.smtpUser = "vedhavarnika.test@gmail.com";
  env.smtpPass = "mock_app_password_16ch";

  User.findOne = (query = {}) => {
    const match = usersStore.find((u) => u.email === query.email) || null;
    return { select: async () => match, then: (res, rej) => Promise.resolve(match).then(res, rej) };
  };
  User.findById = async (id) => usersStore.find((u) => String(u._id) === String(id)) || null;
  User.create = async (data) => {
    const doc = makeSaveable({
      _id: new mongoose.Types.ObjectId(),
      name: "",
      phone: "",
      role: "customer",
      addresses: makeAddressesArray(),
      ...data,
    });
    usersStore.push(doc);
    return doc;
  };
  Cart.findOne = async (q) => cartsStore.find((c) => String(c.user) === String(q.user)) || null;
  Cart.create = async (d) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), items: [], ...d });
    cartsStore.push(doc);
    return doc;
  };
  Order.find = (q = {}) => ({
    sort: async () =>
      ordersStore.filter((o) => Object.entries(q).every(([k, v]) => String(o[k] ?? "") === String(v ?? ""))).reverse(),
  });
  Order.findOne = async (q = {}) =>
    ordersStore.find((o) =>
      Object.entries(q).every(([key, val]) => {
        if (key === "items.productId") return (o.items || []).some((it) => it.productId === val);
        if (val && typeof val === "object" && "$ne" in val) return o[key] !== val.$ne;
        return String(o[key] ?? "") === String(val ?? "");
      })
    ) || null;
  Order.create = async (d) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date(), statusHistory: [], ...d });
    ordersStore.push(doc);
    return doc;
  };

  Product.countDocuments = async () => productsStore.length;
  Product.find = (q = {}) => ({
    sort: async () =>
      productsStore.filter((p) => {
        if (q.isActive?.$ne === false && p.isActive === false) return false;
        return true;
      }),
  });
  Product.findOne = async (q = {}) =>
    productsStore.find((p) => {
      if (q.id && p.id !== q.id) return false;
      if (q.isActive?.$ne === false && p.isActive === false) return false;
      return true;
    }) || null;
  Product.create = async (d) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date(), ...d });
    productsStore.push(doc);
    return doc;
  };
  Product.findOneAndUpdate = async (q = {}, update = {}) => {
    const match = productsStore.find((p) => {
      if (q.id && p.id !== q.id) return false;
      if (q.isActive?.$ne === false && p.isActive === false) return false;
      if (q.stock?.$gte !== undefined && p.stock < q.stock.$gte) return false;
      return true;
    });
    if (!match) return null;
    if (update.$inc?.stock !== undefined) {
      match.stock += update.$inc.stock;
    }
    return match;
  };
  Product.findOneAndDelete = async (q = {}) => {
    const idx = productsStore.findIndex((p) => p.id === q.id);
    if (idx < 0) return null;
    return productsStore.splice(idx, 1)[0];
  };

  Enquiry.find = (q = {}) => ({
    sort: async () => enquiriesStore.filter((e) => !q.status || e.status === q.status).reverse(),
  });
  Enquiry.findById = async (id) => enquiriesStore.find((e) => String(e._id) === String(id)) || null;
  Enquiry.create = async (d) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), createdAt: new Date(), ...d });
    enquiriesStore.push(doc);
    return doc;
  };

  Review.find = (q = {}) => ({
    sort: async () => reviewsStore.filter((r) => !q.productId || r.productId === q.productId).reverse(),
  });
  Review.findOne = async (q = {}) =>
    reviewsStore.find((r) => r.productId === q.productId && String(r.user) === String(q.user)) || null;
  Review.create = async (d) => {
    const doc = makeSaveable({ _id: new mongoose.Types.ObjectId(), createdAt: new Date(), ...d });
    reviewsStore.push(doc);
    return doc;
  };

  setMailTransportForTest({
    sendMail: async (payload) => {
      sentEmails.push(payload);
      return { messageId: `p12-msg-${sentEmails.length}` };
    },
  });

  try {
    await withServer(async (baseUrl) => {
      const custReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "realbuyer@example.com", password: "Password1234" }),
      });
      const custCookie = (custReg.headers.get("set-cookie") || "").split(";")[0];

      const adminReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "admin@vedhavarnika.test", password: "AdminPassword123" }),
      });
      const adminCookie = (adminReg.headers.get("set-cookie") || "").split(";")[0];

      // Customer cannot create products or view admin enquiries (403)
      const forbiddenProd = await fetch(`${baseUrl}/api/admin/products`, {
        headers: { Cookie: custCookie },
      });
      assert.equal(forbiddenProd.status, 403);

      // Admin creates a real product with stock: 3
      const createProd = await fetch(`${baseUrl}/api/admin/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          id: "VV-KURTI-REAL-1",
          name: "Karur Cotton Straight Kurti",
          category: "Kurtis",
          originalPrice: 1899,
          sellingPrice: 1499,
          stock: 3,
          sizes: "S, M, L",
          colors: "Burgundy, Cream",
          material: "100% Cotton",
          washCare: "Gentle hand wash",
          image: "assets/placeholder-blush.svg",
          isNew: true,
          isSample: false,
        }),
      });
      assert.equal(createProd.status, 201);
      const createdProdJson = await createProd.json();
      assert.equal(createdProdJson.product.stock, 3);
      assert.equal(createdProdJson.product.isSample, false);

      // Customer buys 2 units via COD -> stock atomically becomes 1
      await fetch(`${baseUrl}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({ productId: "VV-KURTI-REAL-1", size: "M", color: "Burgundy", quantity: 2 }),
      });
      const orderRes = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({
          customer: {
            name: "Real Buyer",
            email: "realbuyer@example.com",
            phone: "9876543210",
            houseBuilding: "No. 10",
            street: "Temple St",
            city: "Karur",
            district: "Karur",
            state: "Tamil Nadu",
            pincode: "639001",
          },
          paymentMethod: "Cash on Delivery",
        }),
      });
      assert.equal(orderRes.status, 201);
      const orderJson = await orderRes.json();
      assert.equal(productsStore[0].stock, 1);

      // Trying to add 2 units now fails because only 1 remains
      const overStockAdd = await fetch(`${baseUrl}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({ productId: "VV-KURTI-REAL-1", size: "M", color: "Burgundy", quantity: 2 }),
      });
      assert.equal(overStockAdd.status, 400);

      // Customer posts review -> automatically marked verifiedPurchase: true
      const revPost = await fetch(`${baseUrl}/api/products/VV-KURTI-REAL-1/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({ rating: 5, title: "Soft cotton", comment: "Loved the burgundy finish and fit!" }),
      });
      assert.equal(revPost.status, 201);
      const revPostJson = await revPost.json();
      assert.equal(revPostJson.review.verifiedPurchase, true);

      const revList = await fetch(`${baseUrl}/api/products/VV-KURTI-REAL-1/reviews`);
      const revListJson = await revList.json();
      assert.equal(revListJson.count, 1);
      assert.equal(revListJson.averageRating, 5);

      // Customer cancels order -> stock automatically restored back to 3!
      const cancelRes = await fetch(`${baseUrl}/api/orders/${orderJson.order.orderNumber}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({ reason: "Changed mind" }),
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(productsStore[0].stock, 3);

      // Contact Us persists Enquiry in DB & notifies admin email + Admin updates Enquiry status
      const contactRes = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Priya",
          email: "priya@example.com",
          subject: "Bulk festive enquiry",
          message: "Do you accept custom blouse stitching on maxi orders?",
        }),
      });
      assert.equal(contactRes.status, 201);
      const contactJson = await contactRes.json();
      assert.equal(contactJson.persisted, true);
      assert.equal(contactJson.emailNotified, true);
      assert.equal(enquiriesStore.length, 1);

      const adminEnqRes = await fetch(`${baseUrl}/api/admin/enquiries`, {
        headers: { Cookie: adminCookie },
      });
      const adminEnqJson = await adminEnqRes.json();
      assert.equal(adminEnqJson.enquiries.length, 1);

      const updEnqRes = await fetch(`${baseUrl}/api/admin/enquiries/${adminEnqJson.enquiries[0].id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ status: "Resolved", adminNote: "Called customer on WhatsApp" }),
      });
      assert.equal(updEnqRes.status, 200);
      assert.equal(enquiriesStore[0].status, "Resolved");

      // Admin updates & deletes product
      const patchProd = await fetch(`${baseUrl}/api/admin/products/VV-KURTI-REAL-1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ stock: 12 }),
      });
      assert.equal(patchProd.status, 200);
      assert.equal(productsStore[0].stock, 12);

      const delProd = await fetch(`${baseUrl}/api/admin/products/VV-KURTI-REAL-1`, {
        method: "DELETE",
        headers: { Cookie: adminCookie },
      });
      assert.equal(delProd.status, 200);
      assert.equal(productsStore.length, 0);
    });
  } finally {
    setMailTransportForTest(null);
    env.adminEmails = original.adminEmails;
    env.smtpHost = original.smtpHost;
    env.smtpUser = original.smtpUser;
    env.smtpPass = original.smtpPass;
    if (original.readyDescriptor) {
      Object.defineProperty(mongoose.connection, "readyState", original.readyDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findOne = original.userFindOne;
    User.findById = original.userFindById;
    User.create = original.userCreate;
    Cart.findOne = original.cartFindOne;
    Cart.create = original.cartCreate;
    Order.find = original.orderFind;
    Order.findOne = original.orderFindOne;
    Order.create = original.orderCreate;
    Product.find = original.productFind;
    Product.findOne = original.productFindOne;
    Product.create = original.productCreate;
    Product.countDocuments = original.productCountDocuments;
    Product.findOneAndUpdate = original.productFindOneAndUpdate;
    Product.findOneAndDelete = original.productFindOneAndDelete;
    Enquiry.find = original.enquiryFind;
    Enquiry.findById = original.enquiryFindById;
    Enquiry.create = original.enquiryCreate;
    Review.find = original.reviewFind;
    Review.findOne = original.reviewFindOne;
    Review.create = original.reviewCreate;
  }
});
