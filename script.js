const LOGO_SRC = "assets/Logo.jpeg";
const HERO_AUTOPLAY_MS = 10000;
const STORE_CONTACT_PHONE = "+91 6381779199";
const STORE_WHATSAPP_NUMBER = "916381779199";

function ensureAuthModal() {
  if (document.querySelector("#authModal")) return;

  document.body.insertAdjacentHTML(
    "beforeend",
    `
      <div class="auth-modal" id="authModal" aria-hidden="true" inert>
        <div class="auth-modal-backdrop" data-close-auth></div>
        <section class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
          <button class="icon-button auth-close" type="button" data-close-auth aria-label="Close login popup">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <img class="auth-logo" src="${LOGO_SRC}" alt="Vedha Varnika - Art Meets Tradition" />
          <div class="auth-header-copy">
            <h2 id="authModalTitle">Welcome to Vedha Varnika</h2>
            <p class="auth-subtitle" id="authModalSubtitle">Login or create your account</p>
          </div>
          <div class="account-status" id="authModalStatus" hidden></div>
          <div class="profile-actions" id="profileActions" hidden>
            <a href="account.html">My Account</a>
            <a href="wishlist.html">Wishlist</a>
            <a href="track.html">Track Orders</a>
            <a href="checkout.html">Checkout</a>
          </div>
          <form class="auth-form" id="authForm" novalidate>
            <label>
              Email Address
              <input name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </label>
            <label>
              Password
              <input name="password" type="password" autocomplete="current-password" minlength="8" placeholder="Minimum 8 characters" required />
            </label>
            <div class="auth-button-row">
              <button class="button-primary" type="submit" data-auth-submit="login">Login</button>
              <button class="button-secondary" type="button" data-auth-submit="register">Register</button>
            </div>
            <button class="text-button auth-subaction" type="button" data-auth-panel="reset">Forgot Password?</button>
          </form>
          <form class="auth-form" id="resetForm" hidden novalidate>
            <label>
              Email Address
              <input name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </label>
            <button class="button-primary" type="submit">Send Reset Link</button>
            <button class="text-button auth-subaction" type="button" data-auth-panel="auth">Back to Login</button>
          </form>
          <form class="auth-form" id="newPasswordForm" hidden novalidate>
            <label>
              New Password
              <input name="password" type="password" autocomplete="new-password" minlength="8" placeholder="Minimum 8 characters" required />
            </label>
            <label>
              Confirm Password
              <input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter password" required />
            </label>
            <button class="button-primary" type="submit">Update Password</button>
            <button class="text-button auth-subaction" type="button" data-auth-panel="auth">Back to Login</button>
          </form>
          <button class="button-secondary" type="button" id="logoutButton" hidden>Logout</button>
          <p class="form-note" id="authMessage" role="status"></p>
        </section>
      </div>
    `,
  );
}

ensureAuthModal();

function ensureProfileMenu() {
  const navShell = document.querySelector(".nav-shell");
  if (!navShell || document.querySelector("#profileMenu")) return;
  navShell.insertAdjacentHTML(
    "beforeend",
    `<div class="profile-menu" id="profileMenu" hidden></div>`,
  );
}

ensureProfileMenu();

function ensureStoreFeedback() {
  if (document.querySelector("#storeFeedback")) return;
  document.body.insertAdjacentHTML("afterbegin", '<p class="visually-hidden" id="storeFeedback" role="status" aria-live="polite"></p>');
}

ensureStoreFeedback();

function ensureQuickViewModal() {
  if (document.querySelector("#quickViewModal")) return;
  document.body.insertAdjacentHTML(
    "beforeend",
    `
      <div class="quick-view-modal" id="quickViewModal" aria-hidden="true" inert>
        <div class="quick-view-backdrop" data-close-quick-view></div>
        <section class="quick-view-dialog" role="dialog" aria-modal="true" aria-labelledby="quickViewTitle">
          <button class="icon-button quick-view-close" type="button" data-close-quick-view aria-label="Close quick view">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div class="quick-view-body" id="quickViewBody"></div>
        </section>
      </div>
    `,
  );
}

ensureQuickViewModal();

function ensureSizeGuideModal() {
  if (document.querySelector("#sizeGuideModal")) return;
  document.body.insertAdjacentHTML(
    "beforeend",
    `
      <div class="size-guide-modal" id="sizeGuideModal" aria-hidden="true" inert>
        <div class="size-guide-backdrop" data-close-size-guide></div>
        <section class="size-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="sizeGuideTitle">
          <button class="icon-button size-guide-close" type="button" data-close-size-guide aria-label="Close size guide">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <p class="section-kicker">Measurement Reference</p>
          <h2 id="sizeGuideTitle">Size Guide</h2>
          <p class="prototype-note">Placeholder size chart. Exact garment measurements in inches &amp; centimetres will be published once final products are supplied.</p>
          <div class="size-table-wrap">
            <table class="size-guide-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Bust (in)</th>
                  <th>Waist (in)</th>
                  <th>Hip (in)</th>
                  <th>Length (in)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>XS</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
                <tr><td>S</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
                <tr><td>M</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
                <tr><td>L</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
                <tr><td>XL</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
                <tr><td>XXL</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
              </tbody>
            </table>
          </div>
          <div class="size-measure-tips">
            <h3>How to Measure</h3>
            <ul>
              <li><strong>Bust:</strong> Measure comfortably around the fullest part of your chest, keeping the tape level.</li>
              <li><strong>Waist:</strong> Measure around your natural waistline without pulling the tape tight.</li>
              <li><strong>Hip:</strong> Stand with feet together and measure around the fullest part of your hips.</li>
              <li><strong>Length:</strong> Measure vertically from the highest shoulder point down to the desired hemline.</li>
            </ul>
          </div>
        </section>
      </div>
    `,
  );
}

ensureSizeGuideModal();

function ensureCartDrawerEnhancements() {
  const drawer = document.querySelector("#cartDrawer");
  if (!drawer) return;
  const header = drawer.querySelector(".cart-header");
  if (header && !drawer.querySelector("#cartDrawerProgress")) {
    header.insertAdjacentHTML("afterend", '<div class="shipping-progress" id="cartDrawerProgress" hidden></div>');
  }
  const footer = drawer.querySelector(".cart-footer");
  const checkoutLink = drawer.querySelector("#checkoutLink");
  if (footer && checkoutLink && !drawer.querySelector("#viewCartLink")) {
    checkoutLink.insertAdjacentHTML("beforebegin", '<a class="button-secondary cart-view-link" href="cart.html" id="viewCartLink">View Cart</a>');
  }
}

ensureCartDrawerEnhancements();

const IMAGES = {
  blush: "assets/placeholder-blush.svg",
  ivory: "assets/placeholder-ivory.svg",
  sage: "assets/placeholder-sage.svg",
  dress: "assets/placeholder-dress.svg",
  wine: "assets/placeholder-wine.svg",
  rose: "assets/placeholder-rose.svg",
};

const DEFAULT_PRODUCTS = [
  {
    id: "VV-SAMPLE-001",
    name: "Sample Kurti Placeholder 01",
    category: "Kurtis",
    originalPrice: 1499,
    sellingPrice: 1299,
    price: 1299,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.blush,
    gallery: [IMAGES.blush, IMAGES.ivory, IMAGES.sage],
    description:
      "Placeholder entry for the Kurtis collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample straight-cut kurti layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: true,
    isNew: true,
    bestseller: true,
    isSample: true,
  },
  {
    id: "VV-SAMPLE-002",
    name: "Sample Maxi Dress Placeholder 01",
    category: "Maxi Dresses",
    originalPrice: 2799,
    sellingPrice: 2499,
    price: 2499,
    sizes: ["XS", "S", "M", "L"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.dress,
    gallery: [IMAGES.dress, IMAGES.ivory, IMAGES.blush],
    description:
      "Placeholder entry for the Maxi Dresses collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample floor-length maxi dress layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: true,
    isNew: false,
    bestseller: true,
    isSample: true,
  },
  {
    id: "VV-SAMPLE-003",
    name: "Sample Peplum Top Placeholder 01",
    category: "Peplum Tops",
    originalPrice: 1799,
    sellingPrice: 1599,
    price: 1599,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.wine,
    gallery: [IMAGES.wine, IMAGES.blush, IMAGES.dress],
    description:
      "Placeholder entry for the Peplum Tops collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample flared-waist peplum top layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: true,
    isNew: true,
    bestseller: true,
    isSample: true,
  },
  {
    id: "VV-SAMPLE-004",
    name: "Sample Crop Top Placeholder 01",
    category: "Crop Tops",
    originalPrice: 1199,
    sellingPrice: 1199,
    price: 1199,
    sizes: ["XS", "S", "M", "L"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.sage,
    gallery: [IMAGES.sage, IMAGES.ivory, IMAGES.blush],
    description:
      "Placeholder entry for the Crop Tops collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample structured crop top layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: false,
    isNew: true,
    bestseller: false,
    isSample: true,
  },
  {
    id: "VV-SAMPLE-005",
    name: "Sample Kurti Placeholder 02",
    category: "Kurtis",
    originalPrice: 2199,
    sellingPrice: 1899,
    price: 1899,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.ivory,
    gallery: [IMAGES.ivory, IMAGES.dress, IMAGES.sage],
    description:
      "Placeholder entry for the Kurtis collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample tailored kurti layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: true,
    isNew: true,
    bestseller: false,
    isSample: true,
  },
  {
    id: "VV-SAMPLE-006",
    name: "Sample Maxi Dress Placeholder 02",
    category: "Maxi Dresses",
    originalPrice: 2999,
    sellingPrice: 2699,
    price: 2699,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Placeholder Shade A", "Placeholder Shade B"],
    stock: 10,
    image: IMAGES.rose,
    gallery: [IMAGES.rose, IMAGES.dress, IMAGES.sage],
    description:
      "Placeholder entry for the Maxi Dresses collection. Actual product imagery, pricing, colours, and sizing will be supplied.",
    details: "Sample flowing maxi dress layout placeholder.",
    material: "Sample fabric placeholder (details pending)",
    washCare: "Sample placeholder — wash care instructions will be added with final product details.",
    color: "Placeholder Shade A",
    badge: "Sample",
    featured: false,
    isNew: true,
    bestseller: true,
    isSample: true,
  },
];

const COLLECTIONS_META = [
  {
    name: "Kurtis",
    filterValue: "Kurtis",
    image: IMAGES.blush,
    description: "Gracefully tailored everyday and festive kurtis crafted for effortless comfort and timeless Indian charm.",
    href: "shop.html?category=Kurtis#shop",
  },
  {
    name: "Maxi Dresses",
    filterValue: "Maxi Dresses",
    image: IMAGES.dress,
    description: "Flowing floor-length silhouettes blending heritage prints, delicate gathers, and modern occasion poise.",
    href: "shop.html?category=Maxi%20Dresses#shop",
  },
  {
    name: "Peplum Tops",
    filterValue: "Peplum Tops",
    image: IMAGES.wine,
    description: "Flattering flared-waist tops accented with refined artisanal details for day-to-evening versatility.",
    href: "shop.html?category=Peplum%20Tops#shop",
  },
  {
    name: "Crop Tops",
    filterValue: "Crop Tops",
    image: IMAGES.sage,
    description: "Contemporary structured and soft-draped crop tops designed to pair seamlessly with ethnic and fusion wear.",
    href: "shop.html?category=Crop%20Tops#shop",
  },
  {
    name: "Best Sellers",
    filterValue: "Best Sellers",
    image: IMAGES.rose,
    description: "Our most-loved signatures, celebrated for their flattering fit, craftsmanship, and timeless appeal.",
    href: "shop.html?category=Best%20Sellers#shop",
  },
  {
    name: "New Arrivals",
    filterValue: "New Arrivals",
    image: IMAGES.ivory,
    description: "Fresh boutique additions introducing seasonal hues, subtle textures, and contemporary traditional weaves.",
    href: "shop.html?category=New%20Arrivals#shop",
  },
];

const STORAGE_KEYS = {
  products: "vedha_products_v6",
  recentlyViewed: "vedha_recently_viewed_v1",
};

const STATUS_STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];
const SHIPPING_FEE = 99;
const FREE_SHIPPING_THRESHOLD = 999;
const CHECKOUT_RETURN_KEY = "vedha_return_checkout";
const CHECKOUT_DRAFT_KEY = "vedha_checkout_draft_v1";
const PENDING_AUTH_ACTION_KEY = "vedha_pending_auth_action_v1";

const ROUTES = {
  home: "index.html",
  shop: "shop.html",
  product: "product.html",
  track: "track.html",
  orders: "orders.html",
  cart: "cart.html",
  checkout: "checkout.html",
  wishlist: "wishlist.html",
  account: "account.html",
};

const state = {
  products: normalizeProducts(loadState(STORAGE_KEYS.products, DEFAULT_PRODUCTS)),
  cart: [],
  orders: [],
  wishlist: [],
  recentlyViewed: normalizeRecentlyViewed(loadState(STORAGE_KEYS.recentlyViewed, [])),
  user: null,
  authLoaded: false,
  activeHeroSlide: 0,
  activeProductId: "",
  activeSize: "",
  activeColor: "",
  activeImage: "",
  selectedQuantity: 1,
  quickViewProductId: "",
  quickViewSize: "",
  quickViewColor: "",
  quickViewQuantity: 1,
  isZoomed: false,
  authPanel: "auth",
  checkoutNeedsLogin: false,
  checkoutSubmitting: false,
  selectedCheckoutAddressId: "",
  editingAddressId: "",
  selectedOrderId: "",
  cancellingOrderId: "",
  pendingResetToken: "",
  reviewsByProduct: {},
  razorpayConfig: { loaded: false, configured: false, mode: "test", keyId: "", reason: "" },
  profileMenuOpen: false,
  lastAuthFocus: null,
  lastCartFocus: null,
  lastQuickViewFocus: null,
  lastSizeGuideFocus: null,
};

const elements = {
  menuToggle: document.querySelector(".menu-toggle"),
  mobileNav: document.querySelector(".mobile-nav"),
  menuBackdrop: document.querySelector("#menuBackdrop"),
  menuClose: document.querySelector(".menu-close"),
  profileMenu: document.querySelector("#profileMenu"),
  heroImage: document.querySelector(".hero-media img"),
  heroTitle: document.querySelector("#hero-title"),
  heroEyebrows: document.querySelectorAll(".hero-copy .eyebrow"),
  heroPrevious: document.querySelector(".hero-arrow-prev"),
  heroNext: document.querySelector(".hero-arrow-next"),
  heroDots: document.querySelectorAll("[data-hero-slide]"),
  categoryGrid: document.querySelector("#categoryGrid"),
  featuredGrid: document.querySelector("#featuredGrid"),
  newArrivalGrid: document.querySelector("#newArrivalGrid"),
  bestsellerGrid: document.querySelector("#bestsellerGrid"),
  productGrid: document.querySelector("#productGrid"),
  productCount: document.querySelector("#productCount"),
  filterToggle: document.querySelector("#filterToggle"),
  filtersPanel: document.querySelector("#filtersPanel"),
  categoryFilter: document.querySelector("#categoryFilter"),
  sizeFilter: document.querySelector("#sizeFilter"),
  priceFilter: document.querySelector("#priceFilter"),
  sortFilter: document.querySelector("#sortFilter"),
  searchInput: document.querySelector("#searchInput"),
  clearFilters: document.querySelector("#clearFilters"),
  searchAction: document.querySelector(".search-action"),
  accountAction: document.querySelector(".account-action"),
  authTriggers: document.querySelectorAll("[data-open-auth]"),
  authModal: document.querySelector("#authModal"),
  authDialog: document.querySelector(".auth-dialog"),
  authCloseButtons: document.querySelectorAll("[data-close-auth]"),
  wishlistAction: document.querySelector(".wishlist-action"),
  wishlistBadges: document.querySelectorAll(".wishlist-count"),
  detailSection: document.querySelector("#details"),
  productDetailMount: document.querySelector("#productDetailMount"),
  productReviewsSection: document.querySelector("#productReviewsSection"),
  productBreadcrumbName: document.querySelector("#productBreadcrumbName"),
  relatedGrid: document.querySelector("#relatedGrid"),
  relatedSection: document.querySelector("#relatedProductsSection"),
  recentlyViewedGrid: document.querySelector("#recentlyViewedGrid"),
  recentlyViewedSection: document.querySelector("#recentlyViewedSection"),
  quickViewModal: document.querySelector("#quickViewModal"),
  quickViewDialog: document.querySelector(".quick-view-dialog"),
  quickViewBody: document.querySelector("#quickViewBody"),
  quickViewCloseButtons: document.querySelectorAll("[data-close-quick-view]"),
  sizeGuideModal: document.querySelector("#sizeGuideModal"),
  sizeGuideDialog: document.querySelector(".size-guide-dialog"),
  sizeGuideCloseButtons: document.querySelectorAll("[data-close-size-guide]"),
  wishlistGrid: document.querySelector("#wishlistGrid"),
  wishlistCount: document.querySelector("#wishlistCount"),
  cartButton: document.querySelector(".cart-button"),
  cartDrawer: document.querySelector("#cartDrawer"),
  cartDrawerProgress: document.querySelector("#cartDrawerProgress"),
  cartItems: document.querySelector("#cartItems"),
  cartCount: document.querySelector(".cart-count"),
  cartSubtotal: document.querySelector("#cartSubtotal"),
  cartShipping: document.querySelector("#cartShipping"),
  cartTotal: document.querySelector("#cartTotal"),
  cartPageProgress: document.querySelector("#cartPageProgress"),
  cartPageLayout: document.querySelector("#cartPageLayout"),
  cartPageItems: document.querySelector("#cartPageItems"),
  cartPageSummary: document.querySelector("#cartPageSummary"),
  cartPageCount: document.querySelector("#cartPageCount"),
  checkoutTotal: document.querySelector("#checkoutTotal"),
  checkoutSummary: document.querySelector("#checkoutSummary"),
  checkoutForm: document.querySelector("#checkoutForm"),
  checkoutSavedAddresses: document.querySelector("#checkoutSavedAddresses"),
  razorpayStatusNote: document.querySelector("#razorpayStatusNote"),
  checkoutSubmitBtn: document.querySelector("#checkoutSubmitBtn"),
  checkoutMessage: document.querySelector("#checkoutMessage"),
  checkoutLink: document.querySelector("#checkoutLink"),
  closeCart: document.querySelector(".close-cart"),
  drawerBackdrop: document.querySelector("#drawerBackdrop"),
  orderConfirmation: document.querySelector("#orderConfirmation"),
  trackingForm: document.querySelector("#trackingForm"),
  trackingResult: document.querySelector("#trackingResult"),
  accountStatus: document.querySelector("#authModalStatus"),
  authModalSubtitle: document.querySelector("#authModalSubtitle"),
  accountPageStatus: document.querySelector("#accountPageStatus"),
  accountQuickActions: document.querySelector("#accountQuickActions"),
  accountLoginTrigger: document.querySelector("#accountLoginTrigger"),
  accountLogoutTrigger: document.querySelector("#accountLogoutTrigger"),
  profileActions: document.querySelector("#profileActions"),
  authForm: document.querySelector("#authForm"),
  resetForm: document.querySelector("#resetForm"),
  newPasswordForm: document.querySelector("#newPasswordForm"),
  logoutButton: document.querySelector("#logoutButton"),
  authMessage: document.querySelector("#authMessage"),
  customerOrders: document.querySelector("#customerOrders"),
  ordersPageCount: document.querySelector("#ordersPageCount"),
  customerOrderDetail: document.querySelector("#customerOrderDetail"),
  savedAddressList: document.querySelector("#savedAddressList"),
  addAddressToggle: document.querySelector("#addAddressToggle"),
  addressForm: document.querySelector("#addressForm"),
  addressCancelBtn: document.querySelector("#addressCancelBtn"),
  addressFormMessage: document.querySelector("#addressFormMessage"),
  addressSaveBtn: document.querySelector("#addressSaveBtn"),
  contactForm: document.querySelector("#contactForm"),
  contactMessage: document.querySelector("#contactMessage"),
};

const heroSlides = [
  {
    image: "assets/hero-placeholder.svg",
    alt: "Collection hero banner placeholder",
    eyebrow: ["Traditional Roots", "Modern You"],
    title: "Timeless Elegance in Every Thread",
    fit: "contain",
    position: "center center",
  },
  {
    image: IMAGES.rose,
    alt: "Three-quarter view of a woman in a printed ethnic suit and flowing dupatta",
    eyebrow: ["Effortless Drapes", "Everyday Grace"],
    title: "A Graceful Drape for Every Occasion",
    position: "50% 22%",
  },
  {
    image: IMAGES.blush,
    alt: "Close view of floral print, embroidered neckline, and fabric details on a kurti",
    eyebrow: ["Thoughtful Details", "Made to Be Loved"],
    title: "Every Detail Holds a Story",
    position: "50% 18%",
  },
  {
    image: IMAGES.sage,
    alt: "Woman wearing an embroidered sage traditional suit before a warm heritage archway",
    eyebrow: ["A Softer Statement", "Festive Poise"],
    title: "Soft Elegance for Celebrations",
    position: "50% 28%",
  },
];

const heroImagePreloads = elements.heroImage ? heroSlides.map((slide) => {
  const preload = new Image();
  preload.decoding = "async";
  preload.src = slide.image;
  return new Promise((resolve) => {
    if (preload.complete) {
      resolve();
      return;
    }
    preload.addEventListener("load", resolve, { once: true });
    preload.addEventListener("error", resolve, { once: true });
  });
}) : [];

let heroAutoplayTimer = null;
let heroTransitionVersion = 0;

function loadState(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function loadSessionState(key, fallback) {
  try {
    const stored = sessionStorage.getItem(key);
    return stored ? JSON.parse(stored) : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeProducts(products) {
  const ids = new Set();
  const isValidCatalog = Array.isArray(products) && products.length > 0 && products.every((product) => {
    if (!product || typeof product !== "object" || Array.isArray(product)) return false;
    if (typeof product.id !== "string" || !product.id || ids.has(product.id)) return false;
    if (typeof product.name !== "string" || !product.name || typeof product.category !== "string" || !product.category) return false;
    if (typeof product.image !== "string" || !product.image || typeof product.description !== "string") return false;
    if (!Array.isArray(product.sizes) || !product.sizes.length || product.sizes.some((size) => typeof size !== "string" || !size)) return false;
    if (!Number.isFinite(Number(product.price)) || Number(product.price) < 0) return false;
    if (product.salePrice != null && (!Number.isFinite(Number(product.salePrice)) || Number(product.salePrice) < 0)) return false;
    if (product.originalPrice != null && (!Number.isFinite(Number(product.originalPrice)) || Number(product.originalPrice) < 0)) return false;
    if (!Number.isFinite(Number(product.stock)) || Number(product.stock) < 0) return false;
    ids.add(product.id);
    return true;
  });

  const catalog = isValidCatalog ? products : DEFAULT_PRODUCTS;
  return catalog.map((product) => {
    const gallery = Array.isArray(product.gallery)
      ? product.gallery.filter((image) => typeof image === "string" && image)
      : [];
    const sellingPrice = Number(product.sellingPrice ?? product.salePrice ?? product.price) || 0;
    const originalPrice = Math.max(Number(product.originalPrice ?? sellingPrice) || sellingPrice, sellingPrice);
    const colors = Array.isArray(product.colors) && product.colors.length
      ? product.colors.filter((c) => typeof c === "string" && c.trim())
      : [typeof product.color === "string" && product.color ? product.color : "Placeholder Shade"];
    return {
      ...product,
      sellingPrice,
      originalPrice,
      price: sellingPrice,
      discountPercent: originalPrice > sellingPrice ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100) : 0,
      sizes: [...new Set(product.sizes)],
      colors: [...new Set(colors)],
      gallery: gallery.length ? gallery : [product.image],
      details: typeof product.details === "string" && product.details ? product.details : product.description,
      material: typeof product.material === "string" && product.material ? product.material : "Sample fabric placeholder",
      washCare: typeof product.washCare === "string" && product.washCare ? product.washCare : "Sample placeholder — wash care details pending.",
      color: colors[0],
      badge: typeof product.badge === "string" && product.badge ? product.badge : product.category,
      featured: Boolean(product.featured),
      isNew: Boolean(product.isNew),
      bestseller: Boolean(product.bestseller),
      isSample: Boolean(product.isSample),
    };
  });
}

function normalizeRecentlyViewed(ids) {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((id) => typeof id === "string" && id.trim()))].slice(0, 6);
}

function normalizeOrders(orders) {
  if (!Array.isArray(orders)) return [];
  return orders.filter((order) =>
    order &&
    typeof order === "object" &&
    typeof order.id === "string" &&
    order.id &&
    order.customer &&
    typeof order.customer.email === "string" &&
    Array.isArray(order.items) &&
    order.items.every((item) =>
      item &&
      typeof item === "object" &&
      typeof item.name === "string" &&
      typeof item.size === "string" &&
      Number.isFinite(Number(item.quantity)) &&
      Number(item.quantity) > 0 &&
      Number.isFinite(Number(item.price)) &&
      Number(item.price) >= 0,
    ) &&
    Number.isFinite(Number(order.total)) &&
    Number(order.total) >= 0,
  );
}

function normalizeWishlist(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();

  return items
    .map((item) => {
      if (typeof item === "string") return { productId: item, size: "", color: "" };
      if (item && typeof item === "object") {
        return {
          productId: String(item.productId || item.id || ""),
          size: String(item.size || ""),
          color: String(item.color || ""),
        };
      }
      return null;
    })
    .filter((item) => {
      if (!item?.productId) return false;
      const key = `${item.productId}::${item.size}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function normalizeCart(items) {
  if (!Array.isArray(items)) return [];
  const normalized = [];

  items.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const product = getProduct(String(item.productId || ""));
    const size = String(item.size || "");
    const color = String(item.color || product?.color || "");
    const quantity = Math.floor(Number(item.quantity));
    if (!product || !product.sizes.includes(size) || !Number.isFinite(quantity) || quantity < 1) return;

    const existing = normalized.find((entry) => entry.productId === product.id && entry.size === size && (entry.color || "") === color);
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + quantity);
    } else {
      normalized.push({ productId: product.id, size, color, quantity: Math.min(product.stock, quantity) });
    }
  });

  return normalized.filter((item) => item.quantity > 0);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(state.products));
    localStorage.setItem(STORAGE_KEYS.recentlyViewed, JSON.stringify(normalizeRecentlyViewed(state.recentlyViewed)));
    // Remove any legacy local browser auth/cart storage once backend is active.
    ["vedha_accounts_v1", "vedha_auth_session_v1", "vedha_cart_v3", "vedha_wishlist_v1", "vedha_orders_v3"].forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch {
    // Browser storage can be unavailable in strict privacy contexts.
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getProductPrice(product) {
  return Number(product.sellingPrice ?? product.salePrice ?? product.price) || 0;
}

function getOriginalPrice(product) {
  const selling = getProductPrice(product);
  return Math.max(Number(product.originalPrice ?? selling) || selling, selling);
}

function getProductDiscount(product) {
  const selling = getProductPrice(product);
  const original = getOriginalPrice(product);
  if (original <= selling) return 0;
  return Math.round(((original - selling) / original) * 100);
}

function renderProductPrice(product) {
  const price = getProductPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discount = getProductDiscount(product);
  if (originalPrice > price) {
    return `<span class="price"><del>${formatCurrency(originalPrice)}</del> ${formatCurrency(price)} <span class="discount-badge">${discount}% OFF</span></span>`;
  }
  return `<span class="price">${formatCurrency(price)}</span>`;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function on(target, eventName, handler, options) {
  if (target) target.addEventListener(eventName, handler, options);
}

function announceStoreFeedback(message) {
  const feedback = document.querySelector("#storeFeedback");
  if (feedback) feedback.textContent = message;
}

function getParams() {
  return new URLSearchParams(window.location.search);
}

function scrollToSection(selector, fallbackUrl) {
  const target = document.querySelector(selector);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  if (fallbackUrl) window.location.href = fallbackUrl;
}

function buildTrackUrl(orderId, email) {
  const params = new URLSearchParams({ order: orderId, email });
  return `${ROUTES.track}?${params.toString()}#track`;
}

function buildOrderWhatsAppUrl(order) {
  if (!order) return `https://wa.me/${STORE_WHATSAPP_NUMBER}`;
  const customer = order.customer || {};
  const deliveryLine = customer.address || formatAddressLine(customer);
  const itemLines = (order.items || []).map((item) => {
    const lineTotal = Number(item.lineTotal ?? Number(item.price || 0) * Number(item.quantity || 1));
    const specs = [item.size ? `Size: ${item.size}` : "", item.color ? `Colour: ${item.color}` : ""]
      .filter(Boolean)
      .join(", ");
    return `- ${item.name}${specs ? ` (${specs})` : ""} x ${item.quantity} — ${formatCurrency(lineTotal)}`;
  });

  const lines = [
    "Hello Vedha Varnika! I placed an order on your website:",
    "",
    `Order ID: ${order.id || order.orderNumber || ""}`,
    ...(customer.name ? [`Customer: ${customer.name}`] : []),
    ...(customer.phone ? [`Phone: ${customer.phone}`] : []),
    ...(customer.email ? [`Email: ${customer.email}`] : []),
    ...(deliveryLine ? [`Delivery Address: ${deliveryLine}`] : []),
    "",
    "Order Items:",
    ...itemLines,
    "",
    `Subtotal: ${formatCurrency(order.subtotal ?? order.total ?? 0)}`,
    `Shipping: ${Number(order.shipping || 0) > 0 ? formatCurrency(order.shipping) : "Free"}`,
    `Final Total: ${formatCurrency(order.total ?? 0)}`,
    `Payment: ${order.paymentMethod || "Cash on Delivery"} (${order.paymentStatus || "Pending"})`,
    ...(order.razorpayOrderId ? [`Razorpay Order ID: ${order.razorpayOrderId}`] : []),
    ...(order.razorpayPaymentId ? [`Razorpay Payment ID: ${order.razorpayPaymentId}`] : []),
  ];

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function updateActiveNav() {
  const page = document.body.dataset.page || "";
  document.querySelectorAll("[data-nav-page]").forEach((link) => {
    const isActive = link.dataset.navPage === page;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function setMenuOpen(isOpen) {
  if (!elements.menuToggle || !elements.mobileNav) return;
  const wasOpen = elements.mobileNav.classList.contains("is-open");
  if (wasOpen === isOpen) return;

  elements.mobileNav.classList.toggle("is-open", isOpen);
  elements.menuBackdrop?.classList.toggle("is-open", isOpen);
  elements.menuToggle.classList.toggle("is-open", isOpen);
  elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
  elements.menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  elements.mobileNav.setAttribute("aria-hidden", String(!isOpen));
  elements.mobileNav.inert = !isOpen;
  document.documentElement.classList.toggle("menu-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  if (isOpen) elements.menuClose?.focus();
  else if (wasOpen) elements.menuToggle.focus();
}

function closeMenu() {
  setMenuOpen(false);
}

function toggleMenu() {
  if (!elements.menuToggle || !elements.mobileNav) return;
  closeProfileMenu();
  setMenuOpen(!elements.mobileNav.classList.contains("is-open"));
}

function handleCoveredMenuToggle(event) {
  const toggle = elements.menuToggle;
  if (!toggle || toggle.contains(event.target)) return false;

  const rect = toggle.getBoundingClientRect();
  const clickedToggle = event.clientX >= rect.left && event.clientX <= rect.right
    && event.clientY >= rect.top && event.clientY <= rect.bottom;
  const target = event.target.closest?.(".primary-nav, .auth-modal-backdrop, .auth-dialog, .drawer-backdrop, .cart-drawer, .mobile-nav");
  const dialogControl = event.target.closest?.(".auth-dialog a, .auth-dialog button, .auth-dialog input, .auth-dialog select, .auth-dialog textarea");
  if (!clickedToggle || !target || dialogControl) return false;

  event.preventDefault();
  event.stopPropagation();
  if (elements.authModal?.classList.contains("is-open")) closeAuthModal();
  if (elements.cartDrawer?.classList.contains("is-open")) closeCart();
  toggleMenu();
  return true;
}

function closeProfileMenu() {
  state.profileMenuOpen = false;
  if (elements.profileMenu) elements.profileMenu.hidden = true;
  elements.accountAction?.setAttribute("aria-expanded", "false");
}

function toggleProfileMenu() {
  if (!getCurrentUser()) {
    openAuthModal("login");
    return;
  }
  state.profileMenuOpen = !state.profileMenuOpen;
  if (elements.profileMenu) elements.profileMenu.hidden = !state.profileMenuOpen;
  elements.accountAction?.setAttribute("aria-expanded", String(state.profileMenuOpen));
}

function openAuthModal(panel = "auth", message = "") {
  if (!elements.authModal) return;
  if (!elements.authModal.classList.contains("is-open")) state.lastAuthFocus = document.activeElement;
  setAuthPanel(panel);
  renderAccount();
  setAuthMessage(message || "", false);
  elements.authModal.classList.add("is-open");
  elements.authModal.setAttribute("aria-hidden", "false");
  elements.authModal.inert = false;
  document.documentElement.classList.add("modal-open");
  document.body.classList.add("modal-open");

  const focusTarget = elements.authModal.querySelector(".auth-form:not([hidden]) input, #logoutButton:not([hidden]), .auth-close");
  window.setTimeout(() => focusTarget?.focus(), 80);
}

function closeAuthModal() {
  if (!elements.authModal) return;
  const wasOpen = elements.authModal.classList.contains("is-open");
  elements.authModal.classList.remove("is-open");
  elements.authModal.setAttribute("aria-hidden", "true");
  elements.authModal.inert = true;
  document.documentElement.classList.remove("modal-open");
  document.body.classList.remove("modal-open");
  if (wasOpen && state.lastAuthFocus?.isConnected) state.lastAuthFocus.focus();
  state.lastAuthFocus = null;
}

function trapDialogFocus(dialog, event) {
  const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])')]
    .filter((element) => element.getClientRects().length > 0);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return;

  if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}

function getCategories() {
  return [...new Set(state.products.map((product) => product.category))];
}

function getSizes() {
  return [...new Set(state.products.filter((product) => product.stock > 0).flatMap((product) => product.sizes))];
}

function normalizeSearchText(value) {
  return String(value)
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getProduct(productId) {
  return state.products.find((product) => product.id === productId);
}

function getCurrentUser() {
  return state.user || null;
}

function savePendingAuthAction(action) {
  try {
    sessionStorage.setItem(PENDING_AUTH_ACTION_KEY, JSON.stringify(action));
  } catch {
    // Ignore storage unavailability in restricted contexts.
  }
}

function getPendingAuthAction() {
  try {
    const raw = sessionStorage.getItem(PENDING_AUTH_ACTION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearPendingAuthAction() {
  try {
    sessionStorage.removeItem(PENDING_AUTH_ACTION_KEY);
  } catch {
    // Ignore storage unavailability.
  }
}

function requireAuth(pendingAction = null, message = "Login or create your account to continue.") {
  if (getCurrentUser()) return true;
  if (pendingAction) savePendingAuthAction(pendingAction);
  closeQuickView();
  openAuthModal("auth", message);
  return false;
}

async function apiRequest(path, options = {}) {
  if (!window.location.protocol.startsWith("http")) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Please run the Node.js server (`npm start`) and open this page over HTTP to access your account, wishlist, cart, and orders.",
    };
  }

  try {
    const response = await fetch(path, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    if (!response.ok) {
      const staticServerHint =
        response.status === 405 || (response.status === 404 && !data)
          ? `Backend API is not running on ${window.location.origin}. Run \`npm start\` and open http://localhost:5000.`
          : "";
      return {
        ok: false,
        status: response.status,
        data,
        error:
          data?.message ||
          staticServerHint ||
          `Request failed with status ${response.status}.`,
      };
    }
    return { ok: true, status: response.status, data, error: "" };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Unable to reach the Vedha Varnika server. Ensure the backend server is running.",
    };
  }
}

async function loadCatalogProducts() {
  const res = await apiRequest("/api/products");
  if (res.ok && Array.isArray(res.data?.products) && res.data.products.length) {
    state.products = normalizeProducts(res.data.products);
    saveState();
  }
}

async function loadRazorpayConfig() {
  const res = await apiRequest("/api/payments/razorpay/config");
  if (res.ok && res.data) {
    state.razorpayConfig = {
      loaded: true,
      configured: Boolean(res.data.configured),
      mode: res.data.mode || "test",
      keyId: res.data.keyId || "",
      reason: res.data.reason || "",
    };
  } else {
    state.razorpayConfig = {
      loaded: true,
      configured: false,
      mode: "test",
      keyId: "",
      reason: res.error || "Razorpay configuration is unavailable.",
    };
  }
}

let razorpayScriptPromise = null;
function loadRazorpayCheckoutScript() {
  if (typeof window.Razorpay === "function") {
    return Promise.resolve(window.Razorpay);
  }
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (typeof window.Razorpay === "function") resolve(window.Razorpay);
      else reject(new Error("Razorpay Checkout SDK did not initialize."));
    };
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Unable to load Razorpay Checkout. Check your network connection."));
    };
    document.head.appendChild(script);
  });
  return razorpayScriptPromise;
}

async function syncAuthenticatedStoreState() {
  const [wishlistRes, cartRes, ordersRes] = await Promise.all([
    apiRequest("/api/wishlist"),
    apiRequest("/api/cart"),
    apiRequest("/api/orders"),
  ]);

  if (wishlistRes.ok && Array.isArray(wishlistRes.data?.items)) {
    state.wishlist = normalizeWishlist(wishlistRes.data.items);
  }
  if (cartRes.ok && Array.isArray(cartRes.data?.items)) {
    state.cart = normalizeCart(cartRes.data.items);
  }
  if (ordersRes.ok && Array.isArray(ordersRes.data?.orders)) {
    state.orders = normalizeOrders(ordersRes.data.orders);
  }
}

async function syncAccountSession() {
  const res = await apiRequest("/api/auth/me");
  if (res.ok && res.data?.user) {
    state.user = {
      ...res.data.user,
      name: res.data.user.name || String(res.data.user.email || "").split("@")[0],
    };
    await syncAuthenticatedStoreState();
  } else {
    state.user = null;
    state.wishlist = [];
    state.cart = [];
    state.orders = [];
  }
  state.authLoaded = true;
}

const authService = {
  async register({ email, password }) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const res = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email: normalizedEmail, password }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.user = {
      ...res.data.user,
      name: res.data.user.name || normalizedEmail.split("@")[0],
    };
    await syncAuthenticatedStoreState();
    return {
      ok: true,
      user: state.user,
      emailSent: Boolean(res.data?.emailSent),
      message: res.data?.message || "",
    };
  },

  async login({ email, password }) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: normalizedEmail, password }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.user = {
      ...res.data.user,
      name: res.data.user.name || normalizedEmail.split("@")[0],
    };
    await syncAuthenticatedStoreState();
    return {
      ok: true,
      user: state.user,
      emailSent: Boolean(res.data?.emailSent),
      message: res.data?.message || "",
    };
  },

  async requestPasswordReset({ email }) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    const res = await apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: normalizedEmail }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    if (res.data?.emailConfigured) {
      return {
        ok: true,
        message:
          res.data.message ||
          "If an account exists for that email address, a password reset link has been sent.",
      };
    }
    return {
      ok: false,
      error:
        res.data?.message ||
        "Password reset emails require SMTP configuration in .env.",
    };
  },

  async resetPassword({ token, password }) {
    const res = await apiRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    if (res.data?.user) {
      state.user = {
        ...res.data.user,
        name: res.data.user.name || String(res.data.user.email || "").split("@")[0],
      };
      await syncAuthenticatedStoreState();
    }
    return {
      ok: true,
      user: state.user,
      message: res.data?.message || "Your password has been updated.",
    };
  },

  async logout() {
    await apiRequest("/api/auth/logout", { method: "POST" });
    state.user = null;
    state.cart = [];
    state.wishlist = [];
    state.orders = [];
    clearPendingAuthAction();
  },
};

function getProductStock(productId) {
  return getProduct(productId)?.stock || 0;
}

function cartKey(productId, size, color = "") {
  return `${productId}::${size}::${color}`;
}

const cartService = {
  getItems() {
    return state.cart;
  },
  async upsertItem({ productId, size, color, quantity }) {
    const res = await apiRequest("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, size, color, quantity }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.cart = normalizeCart(res.data?.items || []);
    return { ok: true, items: state.cart };
  },
  async updateQuantity({ productId, size, color = "", delta }) {
    const res = await apiRequest("/api/cart/items", {
      method: "PATCH",
      body: JSON.stringify({ productId, size, color, delta }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.cart = normalizeCart(res.data?.items || []);
    return { ok: true, items: state.cart };
  },
  async updateVariant({ productId, size, color = "", nextSize, nextColor }) {
    const res = await apiRequest("/api/cart/items", {
      method: "PATCH",
      body: JSON.stringify({ productId, size, color, nextSize, nextColor }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.cart = normalizeCart(res.data?.items || []);
    return { ok: true, items: state.cart };
  },
  async removeItem({ productId, size, color = "" }) {
    const res = await apiRequest("/api/cart/items", {
      method: "DELETE",
      body: JSON.stringify({ productId, size, color }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.cart = normalizeCart(res.data?.items || []);
    return { ok: true, items: state.cart };
  },
  async moveFromWishlist({ productId, savedSize = "", size, color = "" }) {
    const res = await apiRequest("/api/cart/move-from-wishlist", {
      method: "POST",
      body: JSON.stringify({ productId, savedSize, size, color }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.cart = normalizeCart(res.data?.items || []);
    if (Array.isArray(res.data?.wishlistItems)) {
      state.wishlist = normalizeWishlist(res.data.wishlistItems);
    }
    return { ok: true, items: state.cart };
  },
};

const wishlistService = {
  async toggle({ productId, size = "", color = "", forceAdd = false }) {
    const res = await apiRequest("/api/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ productId, size, color, forceAdd }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.wishlist = normalizeWishlist(res.data?.items || []);
    return { ok: true, added: Boolean(res.data?.added), items: state.wishlist };
  },
  async removeEntry(productId, size = "") {
    const res = await apiRequest(
      `/api/wishlist/${encodeURIComponent(productId)}?size=${encodeURIComponent(size)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    state.wishlist = normalizeWishlist(res.data?.items || []);
    return { ok: true, items: state.wishlist };
  },
};

const addressService = {
  getAll() {
    return Array.isArray(state.user?.addresses) ? state.user.addresses : [];
  },
  getDefault() {
    const list = this.getAll();
    return list.find((addr) => addr.isDefault) || list[0] || null;
  },
  syncAddresses(addresses) {
    if (state.user && Array.isArray(addresses)) {
      state.user.addresses = addresses;
    }
  },
  async create(payload) {
    const res = await apiRequest("/api/addresses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: res.error };
    this.syncAddresses(res.data?.addresses);
    return { ok: true, address: res.data?.address, addresses: res.data?.addresses || [] };
  },
  async update(id, payload) {
    const res = await apiRequest(`/api/addresses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: res.error };
    this.syncAddresses(res.data?.addresses);
    return { ok: true, address: res.data?.address, addresses: res.data?.addresses || [] };
  },
  async setDefault(id) {
    const res = await apiRequest(`/api/addresses/${encodeURIComponent(id)}/default`, {
      method: "PATCH",
    });
    if (!res.ok) return { ok: false, error: res.error };
    this.syncAddresses(res.data?.addresses);
    return { ok: true, addresses: res.data?.addresses || [] };
  },
  async remove(id) {
    const res = await apiRequest(`/api/addresses/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) return { ok: false, error: res.error };
    this.syncAddresses(res.data?.addresses);
    return { ok: true, addresses: res.data?.addresses || [] };
  },
};

function getSubtotal() {
  return state.cart.reduce((total, item) => {
    const product = getProduct(item.productId);
    return total + (product ? getProductPrice(product) * item.quantity : 0);
  }, 0);
}

function getShipping(subtotal = getSubtotal()) {
  if (!state.cart.length || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_FEE;
}

function getCartTotal() {
  const subtotal = getSubtotal();
  return subtotal + getShipping(subtotal);
}

function getCartQuantity() {
  return state.cart.reduce((total, item) => total + item.quantity, 0);
}

function getOrdersForCurrentUser() {
  const user = getCurrentUser();
  if (!user) return [];
  return state.orders.filter((order) => order.customer.email === user.email);
}

function showHeroSlide(direction) {
  setHeroSlide(state.activeHeroSlide + direction);
}

function stopHeroAutoplay() {
  if (heroAutoplayTimer !== null) {
    window.clearInterval(heroAutoplayTimer);
    heroAutoplayTimer = null;
  }
}

function startHeroAutoplay() {
  stopHeroAutoplay();
  if (!elements.heroImage || heroSlides.length < 2 || document.hidden) return;

  heroAutoplayTimer = window.setInterval(() => {
    setHeroSlide(state.activeHeroSlide + 1, { restartAutoplay: false });
  }, HERO_AUTOPLAY_MS);
}

function setHeroSlide(index, { restartAutoplay = true } = {}) {
  if (!elements.heroImage || !elements.heroTitle || elements.heroEyebrows.length < 2) return;

  state.activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
  const slide = heroSlides[state.activeHeroSlide];
  const transitionVersion = ++heroTransitionVersion;

  elements.heroDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === state.activeHeroSlide;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-pressed", String(isActive));
  });

  elements.heroImage.classList.add("is-changing");
  heroImagePreloads[state.activeHeroSlide].then(() => {
    if (transitionVersion !== heroTransitionVersion) return;

    elements.heroImage.src = slide.image;
    elements.heroImage.alt = slide.alt;
    elements.heroImage.dataset.fit = slide.fit || "cover";
    elements.heroImage.style.objectPosition = slide.position || "center center";
    elements.heroEyebrows[0].textContent = slide.eyebrow[0];
    elements.heroEyebrows[1].textContent = slide.eyebrow[1];
    elements.heroTitle.textContent = slide.title;
    window.requestAnimationFrame(() => {
      if (transitionVersion === heroTransitionVersion) {
        elements.heroImage.classList.remove("is-changing");
      }
    });
  });

  if (restartAutoplay) startHeroAutoplay();
}

function getCategoryFilterOptions() {
  return [...getCategories(), "Best Sellers", "New Arrivals"];
}

function renderFilters() {
  if (!elements.categoryFilter || !elements.sizeFilter) return;

  const isInitialRender = elements.categoryFilter.dataset.queryInitialized !== "true";
  const params = getParams();
  const collectionParam = params.get("collection");
  const mappedCollection = collectionParam === "best-sellers"
    ? "Best Sellers"
    : collectionParam === "new-arrivals" ? "New Arrivals" : "";
  const currentCategory = (isInitialRender ? (params.get("category") || mappedCollection) : "") || elements.categoryFilter.value || "all";
  const currentSize = elements.sizeFilter.value || "all";
  const currentPrice = elements.priceFilter?.value || "all";
  const currentSort = (isInitialRender ? params.get("sort") : "") || elements.sortFilter?.value || "featured";
  const filterOptions = getCategoryFilterOptions();

  elements.categoryFilter.innerHTML = [
    '<option value="all">All collections</option>',
    ...filterOptions.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`),
  ].join("");

  elements.sizeFilter.innerHTML = [
    '<option value="all">All sizes</option>',
    ...getSizes().map((size) => `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`),
  ].join("");

  elements.categoryFilter.value = filterOptions.includes(currentCategory) ? currentCategory : "all";
  elements.sizeFilter.value = getSizes().includes(currentSize) ? currentSize : "all";
  if (elements.sortFilter) {
    const hasSortOption = [...elements.sortFilter.options].some((option) => option.value === currentSort);
    elements.sortFilter.value = hasSortOption ? currentSort : "featured";
  }
  elements.categoryFilter.dataset.queryInitialized = "true";
  if (elements.priceFilter) {
    const hasUnder299 = state.products.some((product) => getProductPrice(product) <= 299);
    let under299Option = elements.priceFilter.querySelector('[value="under-299"]');
    if (hasUnder299 && !under299Option) {
      under299Option = new Option("Under \u20b9299", "under-299");
      elements.priceFilter.insertBefore(under299Option, elements.priceFilter.options[1] || null);
    } else if (!hasUnder299 && under299Option) {
      under299Option.remove();
    }
    elements.priceFilter.value = [...elements.priceFilter.options].some((option) => option.value === currentPrice) ? currentPrice : "all";
  }
}

function renderCategories() {
  if (!elements.categoryGrid) return;

  elements.categoryGrid.innerHTML = COLLECTIONS_META.map((item) => `
    <a class="collection-card" href="${escapeHTML(item.href)}" data-category="${escapeHTML(item.filterValue)}">
      <div class="collection-card-media">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)} collection" />
      </div>
      <div class="collection-card-body">
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <span class="collection-link">View Collection <strong aria-hidden="true">&#8594;</strong></span>
      </div>
    </a>
  `).join("");
}

function getControlValue(control, fallback) {
  return control ? control.value : fallback;
}

function getFilteredProducts() {
  const query = normalizeSearchText(getControlValue(elements.searchInput, ""));
  const queryTerms = query ? query.split(/\s+/) : [];
  const category = getControlValue(elements.categoryFilter, "all");
  const size = getControlValue(elements.sizeFilter, "all");
  const price = getControlValue(elements.priceFilter, "all");
  const sort = getControlValue(elements.sortFilter, "featured");

  const filtered = state.products.filter((product) => {
    const searchableText = normalizeSearchText([
      product.name,
      product.category,
      product.description,
      product.details,
      product.material,
      product.color,
      product.badge,
    ].join(" "));
    const matchesQuery = queryTerms.every((term) => searchableText.includes(term));
    const matchesCategory = category === "all"
      || (category === "Best Sellers" && product.bestseller)
      || (category === "New Arrivals" && product.isNew)
      || product.category === category;
    const matchesSize = size === "all" || (product.stock > 0 && product.sizes.includes(size));
    const matchesPrice =
      price === "all" ||
      (() => {
        if (price === "under-299") return getProductPrice(product) <= 299;
        const [min, max] = price.split("-").map(Number);
        const productPrice = getProductPrice(product);
        return productPrice >= min && productPrice <= max;
      })();

    return matchesQuery && matchesCategory && matchesSize && matchesPrice;
  });

  if (sort === "featured") filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
  if (sort === "newest") filtered.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  if (sort === "price-low") filtered.sort((a, b) => getProductPrice(a) - getProductPrice(b));
  if (sort === "price-high") filtered.sort((a, b) => getProductPrice(b) - getProductPrice(a));

  return filtered;
}

function isWishlisted(productId, size = null) {
  if (!getCurrentUser()) return false;
  return state.wishlist.some((item) => item.productId === productId && (size === null || item.size === size));
}

function buildProductUrl(productId) {
  const params = new URLSearchParams({ id: productId });
  return `${ROUTES.product}?${params.toString()}`;
}

function recordRecentlyViewed(productId) {
  if (!getProduct(productId)) return;
  state.recentlyViewed = [productId, ...state.recentlyViewed.filter((id) => id !== productId)].slice(0, 6);
  saveState();
}

function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const sameCategory = state.products.filter((item) => item.id !== product.id && item.category === product.category);
  const others = state.products.filter((item) => item.id !== product.id && item.category !== product.category);
  return [...sameCategory, ...others].slice(0, limit);
}

function openQuickView(productId) {
  const product = getProduct(productId);
  if (!product || !elements.quickViewModal || !elements.quickViewBody) return;
  if (!elements.quickViewModal.classList.contains("is-open")) state.lastQuickViewFocus = document.activeElement;
  state.quickViewProductId = product.id;
  state.quickViewSize = "";
  state.quickViewColor = product.colors[0] || "";
  state.quickViewQuantity = 1;
  renderQuickView();
  elements.quickViewModal.classList.add("is-open");
  elements.quickViewModal.setAttribute("aria-hidden", "false");
  elements.quickViewModal.inert = false;
  document.documentElement.classList.add("modal-open");
  document.body.classList.add("modal-open");
  window.setTimeout(() => elements.quickViewModal.querySelector(".quick-view-close")?.focus(), 60);
}

function closeQuickView() {
  if (!elements.quickViewModal) return;
  const wasOpen = elements.quickViewModal.classList.contains("is-open");
  elements.quickViewModal.classList.remove("is-open");
  elements.quickViewModal.setAttribute("aria-hidden", "true");
  elements.quickViewModal.inert = true;
  if (!elements.authModal?.classList.contains("is-open") && !elements.sizeGuideModal?.classList.contains("is-open")) {
    document.documentElement.classList.remove("modal-open");
    document.body.classList.remove("modal-open");
  }
  if (wasOpen && state.lastQuickViewFocus?.isConnected) state.lastQuickViewFocus.focus();
  state.lastQuickViewFocus = null;
}

function openSizeGuide() {
  if (!elements.sizeGuideModal) return;
  if (!elements.sizeGuideModal.classList.contains("is-open")) state.lastSizeGuideFocus = document.activeElement;
  elements.sizeGuideModal.classList.add("is-open");
  elements.sizeGuideModal.setAttribute("aria-hidden", "false");
  elements.sizeGuideModal.inert = false;
  document.documentElement.classList.add("modal-open");
  document.body.classList.add("modal-open");
  window.setTimeout(() => elements.sizeGuideModal.querySelector(".size-guide-close")?.focus(), 60);
}

function closeSizeGuide() {
  if (!elements.sizeGuideModal) return;
  const wasOpen = elements.sizeGuideModal.classList.contains("is-open");
  elements.sizeGuideModal.classList.remove("is-open");
  elements.sizeGuideModal.setAttribute("aria-hidden", "true");
  elements.sizeGuideModal.inert = true;
  if (!elements.authModal?.classList.contains("is-open") && !elements.quickViewModal?.classList.contains("is-open")) {
    document.documentElement.classList.remove("modal-open");
    document.body.classList.remove("modal-open");
  }
  if (wasOpen && state.lastSizeGuideFocus?.isConnected) state.lastSizeGuideFocus.focus();
  state.lastSizeGuideFocus = null;
}

function productCard(product, options = {}) {
  const selectedSize = options.selectedSize || "";
  const selectedColor = options.selectedColor || product.color || "";
  const selectedSizeOption = (size) => `<option value="${escapeHTML(size)}" ${size === selectedSize ? "selected" : ""}>${escapeHTML(size)}</option>`;
  const selectedColorOption = (color) => `<option value="${escapeHTML(color)}" ${color === selectedColor ? "selected" : ""}>${escapeHTML(color)}</option>`;
  const wishlistLabel = options.wishlistPage && isWishlisted(product.id, selectedSize)
    ? "Remove"
    : isWishlisted(product.id, selectedSize) ? "Saved" : "Save";
  const compact = options.compact ? " product-card-compact" : "";
  const savedSizeAttr = options.wishlistPage ? `data-wishlist-saved-size="${escapeHTML(selectedSize)}"` : "";
  const detailUrl = buildProductUrl(product.id);
  const secondaryAction = options.wishlistPage
    ? `<a class="button-secondary" href="${escapeHTML(detailUrl)}">View Product</a>`
    : `<button class="button-secondary" type="button" data-quick-view="${escapeHTML(product.id)}">Quick View</button>`;
  const primaryAction = options.wishlistPage
    ? `<button class="button-primary" type="button" data-move-to-cart="${escapeHTML(product.id)}" data-saved-size="${escapeHTML(selectedSize)}" data-size="${escapeHTML(selectedSize)}" data-color="${escapeHTML(selectedColor)}" ${product.stock <= 0 ? "disabled" : ""}>Move to Cart</button>`
    : `<button class="button-primary" type="button" data-add="${escapeHTML(product.id)}" data-size="${escapeHTML(selectedSize)}" ${!selectedSize || product.stock <= 0 ? "disabled" : ""}>Add</button>`;
  const colorSelectMarkup = options.wishlistPage
    ? `
        <label class="card-size-field">
          <span>Colour</span>
          <select class="card-size-select" data-color-select aria-label="Choose colour for ${escapeHTML(product.name)}">
            ${product.colors.map(selectedColorOption).join("")}
          </select>
        </label>
      `
    : "";

  return `
    <article class="product-card${compact}">
      <a class="product-image" href="${escapeHTML(detailUrl)}" aria-label="View details for ${escapeHTML(product.name)}">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
        ${product.stock <= 0 ? '<span class="stock-chip">Out of Stock</span>' : ""}
      </a>
      <div class="product-info">
        <div class="product-title-row">
          <h3><a class="product-title-link" href="${escapeHTML(detailUrl)}">${escapeHTML(product.name)}</a></h3>
          ${renderProductPrice(product)}
        </div>
        <p class="product-id-note">ID: ${escapeHTML(product.id)} &middot; ${escapeHTML(product.category)}</p>
        <p class="product-meta">${escapeHTML(product.description)}</p>
        <div class="${options.wishlistPage ? "wishlist-card-selectors" : ""}">
          <label class="card-size-field">
            <span>Size</span>
            <select class="card-size-select" data-size-select aria-label="Choose size for ${escapeHTML(product.name)}">
              <option value="">Choose a size</option>
              ${product.sizes.map(selectedSizeOption).join("")}
            </select>
          </label>
          ${colorSelectMarkup}
        </div>
        <div class="product-actions">
          ${secondaryAction}
          ${primaryAction}
          <button class="favorite-button ${isWishlisted(product.id, selectedSize) ? "is-active" : ""}" type="button" data-wishlist="${escapeHTML(product.id)}" data-wishlist-size="${escapeHTML(selectedSize)}" ${savedSizeAttr} aria-label="${escapeHTML(wishlistLabel)} ${escapeHTML(product.name)}">
            <span aria-hidden="true">&#9825;</span>
            ${escapeHTML(wishlistLabel)}
          </button>
        </div>
        ${options.wishlistPage ? '<p class="form-note card-action-note" role="status"></p>' : ""}
      </div>
    </article>
  `;
}

function miniProductCard(product) {
  const isSaved = isWishlisted(product.id, "");
  const detailUrl = buildProductUrl(product.id);
  return `
    <article class="mini-product-card">
      <a class="mini-card-media" href="${escapeHTML(detailUrl)}" aria-label="View details for ${escapeHTML(product.name)}">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
      </a>
      <div>
        <span class="status-pill">${escapeHTML(product.badge)}</span>
        <h3><a class="product-title-link" href="${escapeHTML(detailUrl)}">${escapeHTML(product.name)}</a></h3>
        <p>${escapeHTML(product.category)} &middot; ${renderProductPrice(product)}</p>
        <label class="card-size-field">
          <span>Size</span>
          <select class="card-size-select" data-size-select aria-label="Choose size for ${escapeHTML(product.name)}">
            <option value="">Choose a size</option>
            ${product.sizes.map((size) => `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`).join("")}
          </select>
        </label>
        <div class="row-actions">
          <button type="button" data-quick-view="${escapeHTML(product.id)}">Quick View</button>
          <button type="button" data-add="${escapeHTML(product.id)}" data-size="" disabled>Add</button>
          <button class="mini-save-button ${isSaved ? "is-active" : ""}" type="button" data-wishlist="${escapeHTML(product.id)}" data-wishlist-size="" aria-label="${isSaved ? "Remove" : "Save"} ${escapeHTML(product.name)} from wishlist">${isSaved ? "Saved" : "Save"}</button>
        </div>
      </div>
    </article>
  `;
}

function renderMerchandising() {
  const featured = state.products.filter((product) => product.featured).slice(0, 3);
  const arrivals = state.products.filter((product) => product.isNew).slice(0, 4);
  const bestsellers = state.products.filter((product) => product.bestseller).slice(0, 4);

  if (elements.featuredGrid) elements.featuredGrid.innerHTML = featured.map((product) => productCard(product, { compact: true })).join("");
  if (elements.newArrivalGrid) elements.newArrivalGrid.innerHTML = arrivals.map(miniProductCard).join("");
  if (elements.bestsellerGrid) elements.bestsellerGrid.innerHTML = bestsellers.map(miniProductCard).join("");
}

function renderProducts() {
  if (!elements.productGrid) return;

  const products = getFilteredProducts();
  if (elements.productCount) {
    elements.productCount.textContent = `${products.length} ${products.length === 1 ? "style" : "styles"}`;
  }

  if (!products.length) {
    elements.productGrid.innerHTML = '<div class="empty-state">No products match the selected filters.</div>';
    return;
  }

  elements.productGrid.innerHTML = products.map((product) => productCard(product)).join("");
}

function renderProductDetail(productId = state.activeProductId) {
  const mount = elements.productDetailMount || elements.detailSection;
  if (!mount) return;
  if (!productId) {
    mount.innerHTML = "";
    return;
  }

  const product = getProduct(productId);
  if (!product) {
    mount.innerHTML = '<div class="empty-state">Product not found. <a class="text-link" href="shop.html">Return to Shop</a></div>';
    return;
  }

  state.activeProductId = product.id;
  if (!product.sizes.includes(state.activeSize)) state.activeSize = "";
  if (!product.colors.includes(state.activeColor)) state.activeColor = product.colors[0] || "";
  if (!product.gallery.includes(state.activeImage)) state.activeImage = product.gallery[0] || product.image;
  state.selectedQuantity = Math.min(Math.max(state.selectedQuantity, 1), Math.max(product.stock, 1));

  if (elements.productBreadcrumbName) elements.productBreadcrumbName.textContent = product.name;
  if (document.body.dataset.page === "product") {
    document.title = `${product.name} | Vedha Varnika`;
  }

  const wishlistButtonLabel = isWishlisted(product.id, state.activeSize) ? "Remove from Wishlist" : "Add to Wishlist";
  const discount = getProductDiscount(product);
  const originalPrice = getOriginalPrice(product);
  const sellingPrice = getProductPrice(product);

  mount.innerHTML = `
    <div class="detail-card">
      <div class="detail-gallery">
        <div class="detail-media-stage ${state.isZoomed ? "is-zoomed" : ""}" data-zoom-stage>
          <img class="detail-main-image" src="${escapeHTML(state.activeImage)}" alt="${escapeHTML(product.name)}" />
          <button class="zoom-toggle-button" type="button" data-zoom-toggle aria-pressed="${String(state.isZoomed)}">
            ${state.isZoomed ? "Reset Zoom" : "Zoom Image"}
          </button>
        </div>
        <div class="detail-thumbnails" aria-label="Product images">
          ${product.gallery
            .map(
              (image, idx) => `
                <button class="thumb-button ${image === state.activeImage ? "is-active" : ""}" type="button" data-detail-image="${escapeHTML(image)}" aria-label="View product image ${idx + 1}">
                  <img src="${escapeHTML(image)}" alt="" />
                </button>
              `,
            )
            .join("")}
        </div>
      </div>
      <div class="detail-copy">
        <div class="detail-eyebrow-row">
          <p class="section-kicker">${escapeHTML(product.category)}</p>
          <span class="status-pill">Product ID: ${escapeHTML(product.id)}</span>
        </div>
        <h1>${escapeHTML(product.name)}</h1>
        <div class="detail-price-block">
          <strong class="detail-selling-price">${formatCurrency(sellingPrice)}</strong>
          ${originalPrice > sellingPrice ? `<del class="detail-original-price">${formatCurrency(originalPrice)}</del><span class="discount-badge">${discount}% OFF</span>` : ""}
        </div>
        ${product.isSample ? '<p class="prototype-note">Sample placeholder listing &mdash; final product images, prices, colours, and stock will be updated.</p>' : ""}
        <p>${escapeHTML(product.description)}</p>
        <p>${escapeHTML(product.details)}</p>
        <div class="detail-meta">
          <span>Availability <strong>${product.isSample ? (product.stock > 0 ? "Sample Placeholder (Pending)" : "Out of stock") : (product.stock > 0 ? `In Stock (${product.stock} left)` : "Out of stock")}</strong></span>
          <span>Fabric <strong>${escapeHTML(product.material)}</strong></span>
          <span>Wash Care <strong>${escapeHTML(product.washCare)}</strong></span>
        </div>
        <p class="detail-shipping-note">Dispatched from Karur within 1&ndash;2 business days &middot; Delivery in 3&ndash;7 business days &middot; Free shipping above &#8377;999.</p>
        <div>
          <label class="field-label">Available Colours</label>
          <div class="size-row" aria-label="Available colours">
            ${product.colors
              .map(
                (color) => `
                  <button class="size-pill size-option ${color === state.activeColor ? "is-active" : ""}" type="button" data-color-option="${escapeHTML(color)}">
                    ${escapeHTML(color)}
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>
        <div>
          <div class="detail-size-head">
            <label class="field-label">Choose Size</label>
            <button class="text-button size-guide-trigger" type="button" data-open-size-guide>Size Guide</button>
          </div>
          <div class="size-row" aria-label="Choose size">
            ${product.sizes
              .map(
                (size) => `
                  <button class="size-pill size-option ${size === state.activeSize ? "is-active" : ""}" type="button" data-size-option="${escapeHTML(size)}">
                    ${escapeHTML(size)}
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>
        <div class="quantity-field">
          <label class="field-label" for="detailQuantityInput">Quantity</label>
          <div class="detail-qty-stepper">
            <button class="quantity-button" type="button" data-detail-qty-dec aria-label="Decrease quantity">-</button>
            <input id="detailQuantityInput" type="number" min="1" max="${Math.max(product.stock, 1)}" value="${state.selectedQuantity}" data-detail-quantity ${product.stock <= 0 ? "disabled" : ""} />
            <button class="quantity-button" type="button" data-detail-qty-inc aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="detail-actions">
          <button class="button-primary" type="button" data-add-detail="${escapeHTML(product.id)}">Add to Cart</button>
          <button class="button-buy-now" type="button" data-buy-now="${escapeHTML(product.id)}">Buy Now</button>
          <button class="button-secondary" type="button" data-wishlist="${escapeHTML(product.id)}" data-wishlist-size="${escapeHTML(state.activeSize)}">${escapeHTML(wishlistButtonLabel)}</button>
        </div>
        <p class="form-note" id="detailActionMessage" role="status"></p>
      </div>
    </div>
  `;
  loadAndRenderProductReviews(product.id);
}

function renderStars(rating) {
  const filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return "&#9733;".repeat(filled) + "&#9734;".repeat(5 - filled);
}

function renderProductReviews(productId) {
  const section = elements.productReviewsSection;
  if (!section) return;
  if (!productId) {
    section.hidden = true;
    return;
  }

  const data = state.reviewsByProduct[productId] || { reviews: [], averageRating: 0, count: 0, loaded: false };
  section.hidden = false;

  const listMarkup = data.reviews.length
    ? data.reviews
        .map(
          (rev) => `
            <article class="review-card">
              <div class="review-card-head">
                <div>
                  <strong>${escapeHTML(rev.authorName)}</strong>
                  ${rev.verifiedPurchase ? '<span class="status-pill is-paid">Verified Purchase</span>' : ""}
                </div>
                <span class="review-stars" aria-label="${Number(rev.rating)} out of 5 stars">${renderStars(rev.rating)}</span>
              </div>
              ${rev.title ? `<h3>${escapeHTML(rev.title)}</h3>` : ""}
              <p>${escapeHTML(rev.comment)}</p>
            </article>
          `
        )
        .join("")
    : '<p class="empty-state">No customer reviews yet. Sign in and be the first to share your feedback on this style.</p>';

  const user = getCurrentUser();
  section.innerHTML = `
    <div class="shop-heading">
      <div>
        <p class="section-kicker">Customer Feedback</p>
        <h2 id="reviews-title">Reviews${data.count ? ` (${data.count} &middot; ${data.averageRating}/5)` : ""}</h2>
      </div>
    </div>
    <div class="reviews-layout">
      <div class="reviews-list">${listMarkup}</div>
      <article class="admin-card review-form-card">
        <h3>Write a Review</h3>
        ${
          user
            ? `
              <form class="contact-form" id="productReviewForm" data-review-product="${escapeHTML(productId)}" novalidate>
                <label>
                  Rating
                  <select name="rating" required>
                    <option value="5">5 Stars &mdash; Loved it</option>
                    <option value="4">4 Stars &mdash; Very good</option>
                    <option value="3">3 Stars &mdash; Good</option>
                    <option value="2">2 Stars &mdash; Fair</option>
                    <option value="1">1 Star &mdash; Needs improvement</option>
                  </select>
                </label>
                <label>
                  Review Title (optional)
                  <input name="title" type="text" maxlength="120" placeholder="Fit, fabric, or finish summary" />
                </label>
                <label>
                  Your Review
                  <textarea name="comment" rows="3" maxlength="1200" placeholder="Share how the fabric, sizing, and look felt" required></textarea>
                </label>
                <button class="button-primary" type="submit">Submit Review</button>
                <p class="form-note" id="productReviewMessage" role="status"></p>
              </form>
            `
            : `
              <p>Sign in with your customer account to submit a review.</p>
              <button class="button-secondary" type="button" data-open-auth>Login to Review</button>
            `
        }
      </article>
    </div>
  `;
}

async function loadAndRenderProductReviews(productId) {
  if (!elements.productReviewsSection || !productId) return;
  const cached = state.reviewsByProduct[productId];
  if (!cached) {
    renderProductReviews(productId);
  }
  const res = await apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews`);
  if (res.ok && res.data) {
    state.reviewsByProduct[productId] = {
      reviews: Array.isArray(res.data.reviews) ? res.data.reviews : [],
      averageRating: Number(res.data.averageRating || 0),
      count: Number(res.data.count || 0),
      loaded: true,
    };
  }
  renderProductReviews(productId);
}

function renderQuickView() {
  if (!elements.quickViewBody) return;
  const product = getProduct(state.quickViewProductId);
  if (!product) {
    elements.quickViewBody.innerHTML = "";
    return;
  }
  if (!product.sizes.includes(state.quickViewSize)) state.quickViewSize = "";
  if (!product.colors.includes(state.quickViewColor)) state.quickViewColor = product.colors[0] || "";
  state.quickViewQuantity = Math.min(Math.max(state.quickViewQuantity, 1), Math.max(product.stock, 1));
  const wishlistLabel = isWishlisted(product.id, state.quickViewSize) ? "Remove from Wishlist" : "Add to Wishlist";
  const detailUrl = buildProductUrl(product.id);

  elements.quickViewBody.innerHTML = `
    <div class="quick-view-grid">
      <div class="quick-view-media">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
      </div>
      <div class="quick-view-info">
        <div class="detail-eyebrow-row">
          <p class="section-kicker">${escapeHTML(product.category)}</p>
          <span class="status-pill">${escapeHTML(product.id)}</span>
        </div>
        <h2 id="quickViewTitle">${escapeHTML(product.name)}</h2>
        <div class="detail-price-block">
          ${renderProductPrice(product)}
        </div>
        <p class="quick-view-desc">${escapeHTML(product.description)}</p>
        <p class="quick-view-meta"><strong>Fabric:</strong> ${escapeHTML(product.material)} &middot; <strong>Wash Care:</strong> ${escapeHTML(product.washCare)}</p>
        <div>
          <label class="field-label">Available Colours</label>
          <div class="size-row">
            ${product.colors.map((color) => `<button class="size-pill size-option ${color === state.quickViewColor ? "is-active" : ""}" type="button" data-qv-color="${escapeHTML(color)}">${escapeHTML(color)}</button>`).join("")}
          </div>
        </div>
        <div>
          <div class="detail-size-head">
            <label class="field-label">Choose Size</label>
            <button class="text-button size-guide-trigger" type="button" data-open-size-guide>Size Guide</button>
          </div>
          <div class="size-row">
            ${product.sizes.map((size) => `<button class="size-pill size-option ${size === state.quickViewSize ? "is-active" : ""}" type="button" data-qv-size="${escapeHTML(size)}">${escapeHTML(size)}</button>`).join("")}
          </div>
        </div>
        <div class="detail-actions">
          <button class="button-primary" type="button" data-qv-add="${escapeHTML(product.id)}">Add to Cart</button>
          <button class="button-buy-now" type="button" data-qv-buy="${escapeHTML(product.id)}">Buy Now</button>
          <button class="button-secondary" type="button" data-qv-wishlist="${escapeHTML(product.id)}">${escapeHTML(wishlistLabel)}</button>
        </div>
        <p class="form-note" id="quickViewMessage" role="status"></p>
        <a class="text-link" href="${escapeHTML(detailUrl)}">View Full Details <span aria-hidden="true">&#8594;</span></a>
      </div>
    </div>
  `;
}

function renderRelatedProducts() {
  if (!elements.relatedGrid) return;
  const current = getProduct(state.activeProductId);
  const related = getRelatedProducts(current, 4);
  if (elements.relatedSection) elements.relatedSection.hidden = !related.length;
  elements.relatedGrid.innerHTML = related.map((item) => productCard(item, { compact: true })).join("");
}

function renderRecentlyViewed() {
  if (!elements.recentlyViewedGrid) return;
  const excludeId = document.body.dataset.page === "product" ? state.activeProductId : "";
  const items = state.recentlyViewed
    .filter((id) => id !== excludeId)
    .map((id) => getProduct(id))
    .filter(Boolean)
    .slice(0, 4);

  if (elements.recentlyViewedSection) elements.recentlyViewedSection.hidden = !items.length;
  elements.recentlyViewedGrid.innerHTML = items.map((item) => productCard(item, { compact: true })).join("");
}

function buyNow(productId, size, quantity = 1, messageEl = null, color = "") {
  const product = getProduct(productId);
  if (!product || product.stock <= 0) {
    if (messageEl) {
      messageEl.className = "form-note message-error";
      messageEl.textContent = "This item is currently unavailable.";
    }
    return false;
  }
  if (!product.sizes.includes(size)) {
    if (messageEl) {
      messageEl.className = "form-note message-error";
      messageEl.textContent = "Please choose a size before proceeding with Buy Now.";
    }
    announceStoreFeedback("Choose an available size before proceeding.");
    return false;
  }

  const chosenColor = color || product.color;
  const amount = Math.min(product.stock, Math.max(1, Math.floor(Number(quantity) || 1)));

  if (!requireAuth({ type: "buy-now", productId: product.id, size, color: chosenColor, quantity: amount }, "Login or create your account to proceed with Buy Now.")) {
    return false;
  }

  return (async () => {
    const result = await cartService.upsertItem({ productId: product.id, size, color: chosenColor, quantity: amount });
    if (!result.ok) {
      announceStoreFeedback(result.error);
      return false;
    }
    renderCart();
    window.location.href = ROUTES.checkout;
    return true;
  })();
}

function renderShippingProgressMarkup(subtotal) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const percent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const unlocked = subtotal >= FREE_SHIPPING_THRESHOLD;
  const message = unlocked
    ? "Congratulations! You have unlocked Free Shipping."
    : subtotal <= 0
      ? `Add ${formatCurrency(FREE_SHIPPING_THRESHOLD)} more to unlock Free Shipping`
      : `Add ${formatCurrency(remaining)} more to unlock Free Shipping`;

  return `
    <div class="shipping-progress-head">
      <p class="shipping-progress-text ${unlocked ? "is-unlocked" : ""}">${escapeHTML(message)}</p>
      <span class="shipping-progress-pct">${percent}%</span>
    </div>
    <div class="shipping-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${FREE_SHIPPING_THRESHOLD}" aria-valuenow="${Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}" aria-label="Free shipping progress">
      <span class="shipping-progress-fill ${unlocked ? "is-unlocked" : ""}" style="width: ${percent}%"></span>
    </div>
  `;
}

async function moveWishlistToCart(productId, savedSize = "", selectedSize = "", selectedColor = "", cardEl = null) {
  const product = getProduct(productId);
  const noteEl = cardEl?.querySelector(".card-action-note");
  if (!product || product.stock <= 0) {
    if (noteEl) {
      noteEl.className = "form-note card-action-note message-error";
      noteEl.textContent = "This item is currently out of stock.";
    }
    return false;
  }
  if (!product.sizes.includes(selectedSize)) {
    if (noteEl) {
      noteEl.className = "form-note card-action-note message-error";
      noteEl.textContent = "Please select a size before moving to cart.";
    }
    announceStoreFeedback("Please select a size before moving to cart.");
    return false;
  }

  const chosenColor = selectedColor || product.color || "";
  if (!requireAuth({ type: "move-to-cart", productId: product.id, savedSize, size: selectedSize, color: chosenColor }, "Login or create your account to move items to your cart.")) {
    return false;
  }

  const result = await cartService.moveFromWishlist({
    productId: product.id,
    savedSize,
    size: selectedSize,
    color: chosenColor,
  });
  if (!result.ok) {
    if (noteEl) {
      noteEl.className = "form-note card-action-note message-error";
      noteEl.textContent = result.error;
    }
    announceStoreFeedback(result.error);
    return false;
  }
  announceStoreFeedback(`${product.name} (${selectedSize}, ${chosenColor}) moved to your cart.`);
  renderAll();
  openCart();
  return true;
}

function renderWishlistCount() {
  const quantity = getCurrentUser() ? state.wishlist.length : 0;
  elements.wishlistBadges.forEach((badge) => {
    badge.textContent = String(quantity);
    badge.setAttribute("aria-label", `${quantity} saved wishlist ${quantity === 1 ? "item" : "items"}`);
  });
  if (elements.wishlistCount) {
    elements.wishlistCount.textContent = `${quantity} saved`;
  }
}

async function toggleWishlist(productId, size = "", color = "", forceAdd = false) {
  const product = getProduct(productId);
  const chosenColor = color || product?.color || "";
  if (!requireAuth({ type: "wishlist", productId, size, color: chosenColor }, "Login or create your account to save styles to your wishlist.")) {
    return false;
  }

  const result = await wishlistService.toggle({
    productId,
    size,
    color: chosenColor,
    forceAdd,
  });
  if (!result.ok) {
    announceStoreFeedback(result.error);
    return false;
  }

  announceStoreFeedback(result.added
    ? `${product?.name || "Product"} saved to your wishlist.`
    : `${product?.name || "Product"} removed from your wishlist.`);
  renderWishlistCount();
  renderWishlist();
  renderProducts();
  renderMerchandising();
  renderProductDetail();
  renderQuickView();
  renderRelatedProducts();
  renderRecentlyViewed();
  return true;
}

function renderWishlist() {
  state.wishlist = normalizeWishlist(state.wishlist).filter((item) => getProduct(item.productId));
  renderWishlistCount();
  if (!elements.wishlistGrid) return;

  if (!getCurrentUser()) {
    elements.wishlistGrid.innerHTML = `
      <div class="empty-state auth-gate-card">
        <p>Please login or create your account to view and manage your personal Wishlist.</p>
        <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
      </div>
    `;
    return;
  }

  const entries = state.wishlist
    .map((entry) => ({ entry, product: getProduct(entry.productId) }))
    .filter((item) => item.product);

  if (!entries.length) {
    elements.wishlistGrid.innerHTML = `
      <div class="empty-state empty-wishlist-card">
        <span class="empty-state-icon" aria-hidden="true">&#9825;</span>
        <h3>Your Wishlist is Empty</h3>
        <p>Save your favourite Kurtis, Maxi Dresses, Peplum Tops, and Crop Tops to revisit anytime.</p>
        <a class="button-primary" href="shop.html">Explore Collections</a>
      </div>
    `;
    return;
  }

  elements.wishlistGrid.innerHTML = entries
    .map(({ entry, product }) =>
      productCard(product, {
        compact: true,
        wishlistPage: document.body.dataset.page === "wishlist",
        selectedSize: entry.size,
        selectedColor: entry.color || product.color,
      }),
    )
    .join("");
}

async function addToCart(productId, size, quantity = 1, color = "") {
  const product = getProduct(productId);
  if (!product || product.stock <= 0) {
    announceStoreFeedback("This style is currently unavailable.");
    return false;
  }
  if (!product.sizes.includes(size)) {
    announceStoreFeedback("Choose an available size before adding this style to your cart.");
    return false;
  }

  const selectedSize = size;
  const chosenColor = color || product.color;
  const amount = Math.min(product.stock, Math.max(1, Math.floor(Number(quantity) || 1)));

  if (!requireAuth({ type: "cart", productId: product.id, size: selectedSize, color: chosenColor, quantity: amount }, "Login or create your account to add items to your cart.")) {
    return false;
  }

  const result = await cartService.upsertItem({ productId: product.id, size: selectedSize, color: chosenColor, quantity: amount });
  if (!result.ok) {
    announceStoreFeedback(result.error);
    return false;
  }
  announceStoreFeedback(`${product.name}, size ${selectedSize}, added to your cart. You have ${getCartQuantity()} ${getCartQuantity() === 1 ? "item" : "items"} in your cart.`);
  renderCart();
  renderCheckoutSummary();
  openCart();
  return true;
}

async function updateCartItem(productId, size, color = "", delta = 0) {
  if (!requireAuth({ type: "open-cart" }, "Login or create your account to update your cart.")) return;
  const result = await cartService.updateQuantity({ productId, size, color, delta });
  if (!result.ok) {
    announceStoreFeedback(result.error);
    return;
  }
  renderCart();
  renderCheckoutSummary();
}

async function removeCartItem(productId, size, color = "") {
  if (!requireAuth({ type: "open-cart" }, "Login or create your account to update your cart.")) return;
  const result = await cartService.removeItem({ productId, size, color });
  if (!result.ok) {
    announceStoreFeedback(result.error);
    return;
  }
  renderCart();
  renderCheckoutSummary();
}

async function updateCartItemVariant(productId, oldSize, oldColor = "", nextSize = oldSize, nextColor = oldColor) {
  if (!requireAuth({ type: "open-cart" }, "Login or create your account to update your cart.")) return;
  const product = getProduct(productId);
  if (!product || !product.sizes.includes(nextSize)) return;
  const result = await cartService.updateVariant({
    productId,
    size: oldSize,
    color: oldColor,
    nextSize,
    nextColor,
  });
  if (!result.ok) {
    announceStoreFeedback(result.error);
    return;
  }
  renderCart();
  renderCheckoutSummary();
}

function renderCartPage() {
  if (!elements.cartPageItems || !elements.cartPageSummary) return;

  const user = getCurrentUser();
  const subtotal = user ? getSubtotal() : 0;
  const shipping = user ? getShipping(subtotal) : 0;
  const total = subtotal + shipping;
  const quantity = user ? getCartQuantity() : 0;

  if (elements.cartPageCount) {
    elements.cartPageCount.textContent = `${quantity} ${quantity === 1 ? "item" : "items"}`;
  }

  if (!user) {
    if (elements.cartPageProgress) elements.cartPageProgress.hidden = true;
    elements.cartPageSummary.hidden = true;
    elements.cartPageItems.innerHTML = `
      <div class="empty-state auth-gate-card">
        <p>Please login or create your account to view and manage your Shopping Cart.</p>
        <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
      </div>
    `;
    return;
  }

  if (elements.cartPageProgress) {
    elements.cartPageProgress.hidden = false;
    elements.cartPageProgress.innerHTML = renderShippingProgressMarkup(subtotal);
  }

  if (!state.cart.length) {
    elements.cartPageSummary.hidden = true;
    elements.cartPageItems.innerHTML = `
      <div class="empty-state empty-wishlist-card">
        <span class="empty-state-icon" aria-hidden="true">&#128717;</span>
        <h3>Your Shopping Cart is Empty</h3>
        <p>Discover handcrafted Kurtis, Maxi Dresses, Peplum Tops, and Crop Tops tailored for your wardrobe.</p>
        <a class="button-primary" href="shop.html">Shop Collections</a>
      </div>
    `;
    return;
  }

  elements.cartPageSummary.hidden = false;
  elements.cartPageItems.innerHTML = state.cart
    .map((item) => {
      const product = getProduct(item.productId);
      if (!product) return "";
      const unitPrice = getProductPrice(product);
      const lineTotal = unitPrice * item.quantity;
      const canIncrease = item.quantity < product.stock;
      const detailUrl = buildProductUrl(product.id);
      const itemColor = item.color || product.color || "";
      return `
        <article class="cart-page-item" data-cart-row data-product-id="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}">
          <a class="cart-page-media" href="${escapeHTML(detailUrl)}">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
          </a>
          <div class="cart-page-item-body">
            <div class="cart-page-item-head">
              <div>
                <p class="product-id-note">ID: ${escapeHTML(product.id)} &middot; ${escapeHTML(product.category)}</p>
                <h3><a class="product-title-link" href="${escapeHTML(detailUrl)}">${escapeHTML(product.name)}</a></h3>
              </div>
              <strong class="price">${formatCurrency(lineTotal)}</strong>
            </div>
            <p class="cart-unit-price">Unit price: ${formatCurrency(unitPrice)}</p>
            <div class="cart-variant-row">
              <label class="card-size-field">
                <span>Size</span>
                <select data-cart-size aria-label="Change size for ${escapeHTML(product.name)}">
                  ${product.sizes.map((sz) => `<option value="${escapeHTML(sz)}" ${sz === item.size ? "selected" : ""}>${escapeHTML(sz)}</option>`).join("")}
                </select>
              </label>
              <label class="card-size-field">
                <span>Colour</span>
                <select data-cart-color aria-label="Change colour for ${escapeHTML(product.name)}">
                  ${product.colors.map((cl) => `<option value="${escapeHTML(cl)}" ${cl === itemColor ? "selected" : ""}>${escapeHTML(cl)}</option>`).join("")}
                </select>
              </label>
            </div>
            <div class="cart-page-item-actions">
              <div class="quantity-control">
                <button class="quantity-button" type="button" data-cart-dec="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}" aria-label="Decrease quantity">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-button" type="button" data-cart-inc="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}" ${canIncrease ? "" : "disabled"} aria-label="Increase quantity">+</button>
              </div>
              <button class="quantity-button" type="button" data-cart-remove="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}">Remove</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  elements.cartPageSummary.innerHTML = `
    <p class="section-kicker">Order Summary</p>
    <h2>Cart Totals</h2>
    <div class="summary-list">
      <div class="summary-row"><span>Items (${quantity})</span><strong>${formatCurrency(subtotal)}</strong></div>
      <div class="summary-row"><span>Shipping</span><strong>${shipping ? formatCurrency(shipping) : "Free"}</strong></div>
    </div>
    <div class="cart-total"><span>Final Total</span><strong>${formatCurrency(total)}</strong></div>
    <a class="button-primary" href="checkout.html">Proceed to Checkout</a>
    <a class="button-secondary" href="wishlist.html">View Wishlist</a>
  `;
}

function renderCart() {
  const user = getCurrentUser();
  const subtotal = user ? getSubtotal() : 0;
  const shipping = user ? getShipping(subtotal) : 0;
  const total = subtotal + shipping;
  const quantity = user ? getCartQuantity() : 0;

  if (elements.cartCount) {
    elements.cartCount.textContent = String(quantity);
    elements.cartCount.setAttribute("aria-label", `${quantity} items in cart`);
  }
  if (elements.cartSubtotal) elements.cartSubtotal.textContent = formatCurrency(subtotal);
  if (elements.cartShipping) elements.cartShipping.textContent = shipping ? formatCurrency(shipping) : "Free";
  if (elements.cartTotal) elements.cartTotal.textContent = formatCurrency(total);

  if (elements.cartDrawerProgress) {
    elements.cartDrawerProgress.hidden = !user;
    elements.cartDrawerProgress.innerHTML = user ? renderShippingProgressMarkup(subtotal) : "";
  }

  renderCartPage();

  if (!elements.cartItems) return;

  if (!user) {
    elements.cartItems.innerHTML = '<div class="empty-state">Login or create your account to view your cart.</div>';
    return;
  }

  if (!state.cart.length) {
    elements.cartItems.innerHTML = '<div class="empty-state">Your cart is empty.</div>';
    return;
  }

  elements.cartItems.innerHTML = state.cart
    .map((item) => {
      const product = getProduct(item.productId);
      if (!product) return "";
      const canIncrease = item.quantity < product.stock;
      const itemColor = item.color || product.color || "";
      return `
        <article class="cart-item">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
          <div>
            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(item.size)}${itemColor ? ` &middot; ${escapeHTML(itemColor)}` : ""} &mdash; ${formatCurrency(getProductPrice(product))}</p>
            <div class="quantity-control">
              <button class="quantity-button" type="button" data-cart-dec="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}">-</button>
              <span>${item.quantity}</span>
              <button class="quantity-button" type="button" data-cart-inc="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}" ${canIncrease ? "" : "disabled"}>+</button>
              <button class="quantity-button" type="button" data-cart-remove="${escapeHTML(product.id)}" data-size="${escapeHTML(item.size)}" data-color="${escapeHTML(itemColor)}">Remove</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function openCart() {
  if (!requireAuth({ type: "open-cart" }, "Login or create your account to open your shopping cart.")) return;
  if (!elements.cartDrawer || !elements.drawerBackdrop) return;
  if (!elements.cartDrawer.classList.contains("is-open")) state.lastCartFocus = document.activeElement;
  elements.cartDrawer.classList.add("is-open");
  elements.drawerBackdrop.classList.add("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "false");
  elements.cartDrawer.inert = false;
  elements.cartButton?.setAttribute("aria-expanded", "true");
  document.documentElement.classList.add("drawer-open");
  document.body.classList.add("drawer-open");
  elements.closeCart?.focus();
}

function closeCart() {
  if (!elements.cartDrawer || !elements.drawerBackdrop) return;
  const wasOpen = elements.cartDrawer.classList.contains("is-open");
  elements.cartDrawer.classList.remove("is-open");
  elements.drawerBackdrop.classList.remove("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "true");
  elements.cartDrawer.inert = true;
  elements.cartButton?.setAttribute("aria-expanded", "false");
  document.documentElement.classList.remove("drawer-open");
  document.body.classList.remove("drawer-open");
  if (wasOpen && state.lastCartFocus?.isConnected) state.lastCartFocus.focus();
  state.lastCartFocus = null;
}

function renderCheckoutSummary() {
  if (!elements.checkoutSummary && !elements.checkoutTotal) return;

  if (elements.checkoutForm) {
    const isSignedIn = Boolean(getCurrentUser());
    let gate = document.querySelector("#checkoutAuthGate");
    if (!isSignedIn) {
      if (!gate) {
        gate = document.createElement("div");
        gate.id = "checkoutAuthGate";
        gate.className = "empty-state auth-gate-card";
        gate.innerHTML = `
          <p>Please login or create your account to proceed to Checkout.</p>
          <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
        `;
        elements.checkoutForm.parentNode?.insertBefore(gate, elements.checkoutForm);
      }
      gate.hidden = false;
      elements.checkoutForm.hidden = true;
    } else {
      if (gate) gate.hidden = true;
      elements.checkoutForm.hidden = false;
      renderCheckoutSavedAddresses();
      renderPaymentMethodNote();
    }
  }

  if (!state.cart.length) {
    if (elements.checkoutSummary) {
      elements.checkoutSummary.innerHTML = '<div class="empty-state">Your checkout summary will appear after you add products.</div>';
    }
    if (elements.checkoutTotal) elements.checkoutTotal.textContent = formatCurrency(0);
    return;
  }

  const subtotal = getSubtotal();
  const shipping = getShipping(subtotal);
  const total = subtotal + shipping;
  if (elements.checkoutTotal) elements.checkoutTotal.textContent = formatCurrency(total);
  if (!elements.checkoutSummary) return;

  elements.checkoutSummary.innerHTML = `
    <div class="summary-list">
      ${state.cart
        .map((item) => {
          const product = getProduct(item.productId);
          if (!product) return "";
          return `
            <div class="summary-row">
              <span>${escapeHTML(product.name)} / ${escapeHTML(item.size)} x ${item.quantity}</span>
              <strong>${formatCurrency(getProductPrice(product) * item.quantity)}</strong>
            </div>
          `;
        })
        .join("")}
      <div class="summary-row">
        <span>Subtotal</span>
        <strong>${formatCurrency(subtotal)}</strong>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <strong>${shipping ? formatCurrency(shipping) : "Free"}</strong>
      </div>
    </div>
  `;
}

function formatAddressLine(addr) {
  if (!addr) return "";
  return [addr.houseBuilding, addr.street, addr.city, addr.district, addr.state]
    .filter(Boolean)
    .join(", ") + (addr.pincode ? ` - ${addr.pincode}` : "");
}

function applyAddressToCheckoutForm(addr, force = true) {
  if (!elements.checkoutForm || !addr) return;
  const setField = (name, val) => {
    const ctrl = elements.checkoutForm.elements[name];
    if (!ctrl) return;
    if (force || !ctrl.value.trim()) ctrl.value = val || "";
  };
  setField("name", addr.fullName);
  setField("phone", addr.phone);
  setField("houseBuilding", addr.houseBuilding);
  setField("street", addr.street);
  setField("city", addr.city);
  setField("district", addr.district);
  setField("state", addr.state);
  setField("pincode", addr.pincode);
}

function renderCheckoutSavedAddresses() {
  if (!elements.checkoutSavedAddresses) return;
  const user = getCurrentUser();
  const addresses = addressService.getAll();
  if (!user || !addresses.length) {
    elements.checkoutSavedAddresses.hidden = true;
    elements.checkoutSavedAddresses.innerHTML = "";
    return;
  }

  if (!state.selectedCheckoutAddressId || (state.selectedCheckoutAddressId !== "new" && !addresses.some((a) => a.id === state.selectedCheckoutAddressId))) {
    const def = addressService.getDefault();
    state.selectedCheckoutAddressId = def ? def.id : addresses[0].id;
  }

  elements.checkoutSavedAddresses.hidden = false;
  elements.checkoutSavedAddresses.innerHTML = `
    <div class="checkout-addresses-head">
      <h3>Saved Delivery Addresses</h3>
      <a class="text-link" href="account.html#addresses">Manage Addresses</a>
    </div>
    <div class="checkout-address-list">
      ${addresses
        .map((addr) => {
          const selected = state.selectedCheckoutAddressId === addr.id;
          return `
            <label class="checkout-address-option ${selected ? "is-selected" : ""}">
              <input type="radio" name="savedAddressChoice" value="${escapeHTML(addr.id)}" ${selected ? "checked" : ""} />
              <div>
                <div class="address-card-head">
                  <strong>${escapeHTML(addr.fullName)} &middot; ${escapeHTML(addr.phone)}</strong>
                  ${addr.isDefault ? '<span class="status-pill">Default</span>' : ""}
                </div>
                <p>${escapeHTML(formatAddressLine(addr))}</p>
              </div>
            </label>
          `;
        })
        .join("")}
      <label class="checkout-address-option ${state.selectedCheckoutAddressId === "new" ? "is-selected" : ""}">
        <input type="radio" name="savedAddressChoice" value="new" ${state.selectedCheckoutAddressId === "new" ? "checked" : ""} />
        <div>
          <strong>Enter a different delivery address</strong>
        </div>
      </label>
    </div>
  `;
}

function getCheckoutDetails() {
  if (!elements.checkoutForm) return null;
  const formData = new FormData(elements.checkoutForm);
  const houseBuilding = formData.get("houseBuilding")?.trim() || "";
  const street = formData.get("street")?.trim() || "";
  const city = formData.get("city")?.trim() || "";
  const district = formData.get("district")?.trim() || "";
  const stateVal = formData.get("state")?.trim() || "";
  const pincode = formData.get("pincode")?.trim() || "";
  return {
    name: formData.get("name")?.trim() || "",
    email: formData.get("email")?.trim().toLowerCase() || "",
    phone: formData.get("phone")?.trim() || "",
    houseBuilding,
    street,
    city,
    district,
    state: stateVal,
    address: [houseBuilding, street, city, district, stateVal].filter(Boolean).join(", ") + (pincode ? ` - ${pincode}` : ""),
    pincode,
    paymentMethod: formData.get("paymentMethod") || "cod",
    saveAddress: elements.checkoutForm.elements.saveAddress?.checked || false,
  };
}

function validateCheckoutDetails(details) {
  if (!details) return "Checkout details are unavailable.";
  const requiredFields = [
    ["name", "full name"],
    ["email", "email"],
    ["phone", "phone number"],
    ["houseBuilding", "House / Building"],
    ["street", "Street"],
    ["city", "City"],
    ["district", "District"],
    ["state", "State"],
    ["pincode", "PIN code"],
  ];
  const missing = requiredFields.find(([key]) => !details[key]);
  if (missing) return `Please enter your ${missing[1]}.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) return "Enter a valid email address.";
  if (!/^[0-9]{6}$/.test(details.pincode)) return "Enter a valid 6-digit PIN code.";
  if (!/^\d{10}$/.test(details.phone.replace(/\s+/g, ""))) return "Enter a valid 10-digit phone number.";
  return "";
}

function saveCheckoutDraft() {
  const details = getCheckoutDetails();
  if (!details) return;
  try {
    sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(details));
  } catch {
    // Checkout draft storage is only a convenience for this static demo.
  }
}

function restoreCheckoutDraft() {
  if (!elements.checkoutForm) return;
  let details = null;
  try {
    const stored = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    details = stored ? JSON.parse(stored) : null;
  } catch {
    details = null;
  }
  if (!details) return;

  Object.entries(details).forEach(([key, value]) => {
    if (elements.checkoutForm.elements[key] && value) {
      elements.checkoutForm.elements[key].value = value;
    }
  });
}

function validateStockBeforeCheckout() {
  for (const item of state.cart) {
    const product = getProduct(item.productId);
    if (!product) return "A product in your cart is no longer available.";
    if (item.quantity > product.stock) {
      return `${product.name} has only ${product.stock} left in stock.`;
    }
  }
  return "";
}

function getNextOrderId() {
  const highest = state.orders.reduce((max, order) => {
    const number = Number(String(order.id).replace(/\D/g, ""));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 1000);
  return `VV-${highest + 1}`;
}

function setCheckoutSubmitting(isSubmitting, label = "") {
  state.checkoutSubmitting = Boolean(isSubmitting);
  if (elements.checkoutSubmitBtn) {
    elements.checkoutSubmitBtn.disabled = state.checkoutSubmitting;
    elements.checkoutSubmitBtn.textContent = label || (state.checkoutSubmitting ? "Processing..." : "Place Order");
  }
}

function renderPaymentMethodNote() {
  if (!elements.razorpayStatusNote || !elements.checkoutForm) return;
  const method = elements.checkoutForm.elements.paymentMethod?.value || "cod";
  if (method !== "razorpay") {
    elements.razorpayStatusNote.hidden = true;
    elements.razorpayStatusNote.className = "form-note";
    elements.razorpayStatusNote.textContent = "";
    if (!state.checkoutSubmitting && elements.checkoutSubmitBtn) {
      elements.checkoutSubmitBtn.textContent = "Place Order";
    }
    return;
  }

  elements.razorpayStatusNote.hidden = false;
  if (!state.razorpayConfig.configured) {
    elements.razorpayStatusNote.className = "form-note message-error";
    elements.razorpayStatusNote.textContent =
      state.razorpayConfig.reason ||
      "Razorpay Test Mode credentials are not configured in .env yet. You can continue with Cash on Delivery.";
  } else {
    elements.razorpayStatusNote.className = "form-note message-success";
    elements.razorpayStatusNote.textContent = `Razorpay (${state.razorpayConfig.mode} mode) is active. Your payment is verified on the server before confirmation and WhatsApp order dispatch (${STORE_CONTACT_PHONE}).`;
  }
  if (!state.checkoutSubmitting && elements.checkoutSubmitBtn) {
    elements.checkoutSubmitBtn.textContent = "Pay with Razorpay";
  }
}

async function createOrder(customer, paymentMethod, saveAddress = false) {
  const res = await apiRequest("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      customer,
      paymentMethod: paymentMethod === "razorpay" ? "razorpay" : "cod",
      saveAddress: Boolean(saveAddress),
    }),
  });
  if (!res.ok || !res.data?.order) {
    return { ok: false, error: res.error };
  }

  const order = res.data.order;
  state.orders.unshift(order);
  state.cart = [];
  await loadCatalogProducts();
  if (saveAddress) {
    const meRes = await apiRequest("/api/auth/me");
    if (meRes.ok && meRes.data?.user) {
      state.user = {
        ...meRes.data.user,
        name: meRes.data.user.name || String(meRes.data.user.email || "").split("@")[0],
      };
    }
  }
  renderAll();
  return { ok: true, order, emailSent: Boolean(res.data?.emailSent) };
}

function showOrderSuccess(order, emailSent = false) {
  try {
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    sessionStorage.removeItem(CHECKOUT_RETURN_KEY);
  } catch {
    // Ignore storage unavailability.
  }

  if (elements.checkoutMessage) {
    elements.checkoutMessage.className = "form-note message-success";
    elements.checkoutMessage.textContent =
      order.paymentStatus === "Paid"
        ? `Payment verified and order ${order.id} confirmed.`
        : `Order ${order.id} has been placed successfully.`;
  }
  if (elements.checkoutForm) elements.checkoutForm.reset();
  closeCart();

  if (!elements.orderConfirmation) return;
  const deliveryLine = order.customer?.address || formatAddressLine(order.customer);
  const whatsappUrl = buildOrderWhatsAppUrl(order);
  elements.orderConfirmation.hidden = false;
  elements.orderConfirmation.innerHTML = `
    <div class="confirmation-card">
      <img class="confirmation-logo" src="${LOGO_SRC}" alt="Vedha Varnika - Art Meets Tradition" />
      <p class="section-kicker">Order Confirmed</p>
      <h2>${escapeHTML(order.id)}</h2>
      <p>Thank you, ${escapeHTML(order.customer.name)}. Order total: ${formatCurrency(order.total)}.</p>
      ${emailSent ? `<p>A confirmation email has been sent to <strong>${escapeHTML(order.customer.email)}</strong>.</p>` : ""}
      ${deliveryLine ? `<p><strong>Delivery Address:</strong> ${escapeHTML(deliveryLine)}</p>` : ""}
      <p><strong>Payment:</strong> ${escapeHTML(order.paymentMethod)} &mdash; ${escapeHTML(order.paymentStatus)}</p>
      ${order.razorpayOrderId ? `<p><strong>Razorpay Order ID:</strong> ${escapeHTML(order.razorpayOrderId)}</p>` : ""}
      ${order.razorpayPaymentId ? `<p><strong>Payment ID:</strong> ${escapeHTML(order.razorpayPaymentId)}</p>` : ""}
      <p class="confirmation-whatsapp-note">Redirecting your order details to Vedha Varnika on WhatsApp (${escapeHTML(STORE_CONTACT_PHONE)}). If WhatsApp did not open automatically, click the button below.</p>
      <div class="detail-actions">
        <a class="button-primary button-whatsapp" href="${escapeHTML(whatsappUrl)}" target="_blank" rel="noopener noreferrer" data-whatsapp-order>Send Order on WhatsApp</a>
        <a class="button-secondary" href="${buildTrackUrl(order.id, order.customer.email)}">Track Order</a>
        <a class="button-secondary" href="${ROUTES.shop}">Continue Shopping</a>
      </div>
    </div>
  `;
  elements.orderConfirmation.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  } catch {
    // Popup blockers may stop automatic new-tab opening; the manual button stays visible above.
  }
}

function fillCheckoutFromUser(options = {}) {
  const user = getCurrentUser();
  if (!user || !elements.checkoutForm) return;

  const preserveExisting = Boolean(options.preserveExisting);
  const setValue = (name, value, force = false) => {
    const control = elements.checkoutForm.elements[name];
    if (!control) return;
    if (force || !preserveExisting || !control.value.trim()) control.value = value || "";
  };

  setValue("name", user.name);
  setValue("email", user.email, true);
  setValue("phone", user.phone);

  const selected =
    addressService.getAll().find((addr) => addr.id === state.selectedCheckoutAddressId) ||
    addressService.getDefault();

  if (selected && state.selectedCheckoutAddressId !== "new") {
    state.selectedCheckoutAddressId = selected.id;
    applyAddressToCheckoutForm(selected, !preserveExisting);
  }
}

async function initiateRazorpayCheckout(customer, saveAddress) {
  await loadRazorpayConfig();
  if (!state.razorpayConfig.configured) {
    renderPaymentMethodNote();
    return {
      ok: false,
      error:
        state.razorpayConfig.reason ||
        "Razorpay Test Mode credentials are not configured in .env yet.",
    };
  }

  let RazorpayCtor;
  try {
    RazorpayCtor = await loadRazorpayCheckoutScript();
  } catch (err) {
    return { ok: false, error: err.message };
  }

  const orderInitRes = await apiRequest("/api/payments/razorpay/order", {
    method: "POST",
    body: JSON.stringify({ customer, saveAddress: Boolean(saveAddress) }),
  });
  if (!orderInitRes.ok || !orderInitRes.data?.razorpayOrder) {
    return { ok: false, error: orderInitRes.error };
  }

  const { order: pendingOrder, razorpayOrder } = orderInitRes.data;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      resolve(outcome);
    };

    const rzp = new RazorpayCtor({
      key: razorpayOrder.keyId,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency || "INR",
      name: "Vedha Varnika",
      description: `Order ${pendingOrder.orderNumber}`,
      order_id: razorpayOrder.id,
      prefill: {
        name: customer.name,
        email: customer.email,
        contact: customer.phone,
      },
      notes: {
        orderNumber: pendingOrder.orderNumber,
      },
      theme: {
        color: "#7a2f45",
      },
      modal: {
        ondismiss: async () => {
          const failRes = await apiRequest("/api/payments/razorpay/failure", {
            method: "POST",
            body: JSON.stringify({
              razorpay_order_id: razorpayOrder.id,
              status: "Cancelled",
              reason: "Payment window closed by customer.",
            }),
          });
          await syncAuthenticatedStoreState();
          renderAll();
          finish({
            ok: false,
            error:
              failRes.data?.message ||
              "Payment cancelled. Your bag is preserved so you can retry or use Cash on Delivery.",
          });
        },
      },
      handler: async (response) => {
        const verifyRes = await apiRequest("/api/payments/razorpay/verify", {
          method: "POST",
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            saveAddress: Boolean(saveAddress),
          }),
        });
        if (!verifyRes.ok || !verifyRes.data?.order) {
          await syncAuthenticatedStoreState();
          renderAll();
          finish({
            ok: false,
            error:
              verifyRes.error ||
              "Payment signature verification failed. Order has not been confirmed.",
          });
          return;
        }
        await Promise.all([syncAuthenticatedStoreState(), loadCatalogProducts()]);
        renderAll();
        finish({
          ok: true,
          order: verifyRes.data.order,
          emailSent: Boolean(verifyRes.data?.emailSent),
        });
      },
    });

    if (typeof rzp.on === "function") {
      rzp.on("payment.failed", async (failEvent) => {
        const reason =
          failEvent?.error?.description ||
          failEvent?.error?.reason ||
          "Payment authorization failed.";
        const failRes = await apiRequest("/api/payments/razorpay/failure", {
          method: "POST",
          body: JSON.stringify({
            razorpay_order_id: razorpayOrder.id,
            status: "Failed",
            reason,
          }),
        });
        await Promise.all([syncAuthenticatedStoreState(), loadCatalogProducts()]);
        renderAll();
        finish({
          ok: false,
          error:
            failRes.data?.message ||
            `Payment failed: ${reason}. Your bag is preserved so you can try again.`,
        });
      });
    }

    rzp.open();
  });
}

async function handleCheckout(event) {
  event.preventDefault();
  if (!elements.checkoutMessage || !elements.checkoutForm || state.checkoutSubmitting) return;
  elements.checkoutMessage.className = "form-note";
  elements.checkoutMessage.textContent = "";

  const user = getCurrentUser();
  if (!state.cart.length) {
    elements.checkoutMessage.className = "form-note message-error";
    elements.checkoutMessage.textContent = "Add at least one product to checkout.";
    openCart();
    return;
  }

  if (!user) {
    state.checkoutNeedsLogin = true;
    saveCheckoutDraft();
    try {
      sessionStorage.setItem(CHECKOUT_RETURN_KEY, "1");
    } catch {
      // Session storage convenience only.
    }
    elements.checkoutMessage.className = "form-note message-error";
    elements.checkoutMessage.textContent = "Login or create your account to place this order.";
    requireAuth({ type: "checkout" }, "Login or create your account to place this order.");
    return;
  }

  const details = getCheckoutDetails();
  const detailsMessage = validateCheckoutDetails(details);
  if (detailsMessage) {
    elements.checkoutMessage.className = "form-note message-error";
    elements.checkoutMessage.textContent = detailsMessage;
    return;
  }

  const stockMessage = validateStockBeforeCheckout();
  if (stockMessage) {
    elements.checkoutMessage.className = "form-note message-error";
    elements.checkoutMessage.textContent = stockMessage;
    renderCart();
    openCart();
    return;
  }

  const customer = {
    name: details.name,
    email: details.email,
    phone: details.phone.replace(/\s+/g, ""),
    houseBuilding: details.houseBuilding,
    street: details.street,
    city: details.city,
    district: details.district,
    state: details.state,
    address: details.address,
    pincode: details.pincode,
  };
  const paymentMethod = details.paymentMethod;

  if (customer.email !== user.email) {
    elements.checkoutMessage.className = "form-note message-error";
    elements.checkoutMessage.textContent = "Use the email from your logged-in customer account for this checkout.";
    return;
  }

  setCheckoutSubmitting(
    true,
    paymentMethod === "razorpay" ? "Initializing Payment..." : "Placing Order..."
  );
  try {
    const result =
      paymentMethod === "razorpay"
        ? await initiateRazorpayCheckout(customer, details.saveAddress)
        : await createOrder(customer, paymentMethod, details.saveAddress);

    if (!result.ok) {
      elements.checkoutMessage.className = "form-note message-error";
      elements.checkoutMessage.textContent = result.error;
      return;
    }

    showOrderSuccess(result.order, result.emailSent);
    renderCustomerOrders();
  } finally {
    setCheckoutSubmitting(false);
    renderPaymentMethodNote();
  }
}

function normalizeOrderStatus(status) {
  if (status === "Order Placed") return "Pending";
  if (status === "Order Confirmed") return "Confirmed";
  if (status === "Out for Delivery") return "Shipped";
  return status || "Pending";
}

function getStatusPillVariant(status) {
  const value = String(status || "").toLowerCase();
  if (value === "cancelled" || value === "failed") return "is-cancelled";
  if (value === "paid" || value === "delivered") return "is-paid";
  return "";
}

function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString("en-IN");
}

function renderOrderItemsHtml(order) {
  return (order.items || [])
    .map((item) => {
      const catalogItem = getProduct(item.productId);
      const thumb = item.image || catalogItem?.image || "assets/placeholder-ivory.svg";
      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
      return `
        <div class="order-item-card">
          <img class="order-item-thumb" src="${escapeHTML(thumb)}" alt="${escapeHTML(item.name)}" />
          <div class="order-item-meta">
            <h4>${escapeHTML(item.name)}</h4>
            <p>Size: ${escapeHTML(item.size)}${item.color ? ` &middot; Colour: ${escapeHTML(item.color)}` : ""}</p>
            <p>Qty: ${Number(item.quantity) || 1} &times; ${formatCurrency(item.price)}</p>
          </div>
          <strong>${formatCurrency(lineTotal)}</strong>
        </div>
      `;
    })
    .join("");
}

function renderOrderTimelineHtml(order) {
  const currentStatus = normalizeOrderStatus(order.status);
  const currentIndex = STATUS_STEPS.indexOf(currentStatus);
  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];

  const stepsMarkup =
    currentStatus === "Cancelled"
      ? `<p class="form-note message-error">This order was cancelled.${order.cancellationReason ? ` Reason: ${escapeHTML(order.cancellationReason)}` : ""}</p>`
      : `<div class="progress-steps">
          ${STATUS_STEPS.map(
            (step, index) => `
              <span class="progress-step ${currentIndex >= 0 && index <= currentIndex ? "is-active" : ""}">${escapeHTML(step)}</span>
            `,
          ).join("")}
        </div>`;

  const historyMarkup = history.length
    ? `
      <ul class="order-timeline-log">
        ${history
          .slice()
          .reverse()
          .map(
            (entry) => `
              <li class="order-timeline-entry">
                <strong>${escapeHTML(normalizeOrderStatus(entry.status))}</strong>
                <span>${escapeHTML(formatDateTime(entry.timestamp))}${entry.note ? ` &mdash; ${escapeHTML(entry.note)}` : ""}</span>
              </li>
            `,
          )
          .join("")}
      </ul>
    `
    : "";

  return `${stepsMarkup}${historyMarkup}`;
}

function renderTracking(order) {
  if (!elements.trackingResult) return;

  if (!order) {
    elements.trackingResult.innerHTML = '<div class="empty-state">No matching order found for that order ID and email.</div>';
    return;
  }

  let trackingLink = "";
  try {
    const courierUrl = new URL(order.trackingUrl);
    if (courierUrl.protocol === "https:") trackingLink = courierUrl.href;
  } catch {
    trackingLink = "";
  }
  const normalizedStatus = normalizeOrderStatus(order.status);
  const deliveryLine = order.customer?.address || formatAddressLine(order.customer);

  elements.trackingResult.innerHTML = `
    <div class="tracking-card">
      <div class="order-detail-head">
        <div>
          <h3>${escapeHTML(order.id)}</h3>
          <p>${escapeHTML(order.customer.name)} &mdash; ${formatCurrency(order.total)}</p>
        </div>
        <div class="order-badges">
          <span class="status-pill ${getStatusPillVariant(normalizedStatus)}">${escapeHTML(normalizedStatus)}</span>
          <span class="status-pill ${getStatusPillVariant(order.paymentStatus)}">Payment: ${escapeHTML(order.paymentStatus)}</span>
        </div>
      </div>
      ${renderOrderTimelineHtml(order)}
      <p><strong>Order Date:</strong> ${escapeHTML(formatDateTime(order.createdAt))}</p>
      <p><strong>Delivery Address:</strong> ${escapeHTML(deliveryLine)}</p>
      <div class="order-items-detailed">${renderOrderItemsHtml(order)}</div>
      <p><strong>Subtotal:</strong> ${formatCurrency(order.subtotal)} &middot; <strong>Shipping:</strong> ${order.shipping ? formatCurrency(order.shipping) : "Free"} &middot; <strong>Total:</strong> ${formatCurrency(order.total)}</p>
      <p><strong>Payment Method:</strong> ${escapeHTML(order.paymentMethod)} (${escapeHTML(order.paymentStatus)})</p>
      ${order.razorpayOrderId ? `<p><strong>Razorpay Order ID:</strong> ${escapeHTML(order.razorpayOrderId)}</p>` : ""}
      ${order.razorpayPaymentId ? `<p><strong>Payment ID:</strong> ${escapeHTML(order.razorpayPaymentId)}</p>` : ""}
      ${order.paymentFailureReason ? `<p><strong>Payment Note:</strong> ${escapeHTML(order.paymentFailureReason)}</p>` : ""}
      <p><strong>Courier:</strong> ${escapeHTML(order.courier || "Not assigned")} &middot; <strong>Tracking Number:</strong> ${escapeHTML(order.trackingCode || "Not assigned")}</p>
      ${trackingLink ? `<a class="text-link" href="${escapeHTML(trackingLink)}" target="_blank" rel="noopener noreferrer">Open courier tracking</a>` : ""}
    </div>
  `;
}

async function handleTracking(event) {
  event.preventDefault();
  if (!elements.trackingForm) return;
  const formData = new FormData(elements.trackingForm);
  const orderId = String(formData.get("orderId") || "").trim().toUpperCase();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!orderId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    elements.trackingResult.innerHTML = '<div class="empty-state">Enter an order ID and a valid checkout email address.</div>';
    return;
  }

  let order = state.orders.find((item) => item.id.toUpperCase() === orderId && item.customer.email === email);
  if (!order) {
    if (!getCurrentUser()) {
      elements.trackingResult.innerHTML = `
        <div class="empty-state auth-gate-card">
          <p>Please login with your account to securely view order tracking details.</p>
          <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
        </div>
      `;
      return;
    }
    const res = await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`);
    if (res.ok && res.data?.order && res.data.order.customer?.email === email) {
      order = res.data.order;
    }
  }
  renderTracking(order);
}

async function handleContactSubmit(event) {
  event.preventDefault();
  if (!elements.contactForm || !elements.contactMessage) return;
  const formData = new FormData(elements.contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !subject || !message) {
    elements.contactMessage.className = "form-note message-error";
    elements.contactMessage.textContent = "Please complete all fields before submitting your enquiry.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    elements.contactMessage.className = "form-note message-error";
    elements.contactMessage.textContent = "Please enter a valid email address.";
    return;
  }

  const res = await apiRequest("/api/contact", {
    method: "POST",
    body: JSON.stringify({ name, email, subject, message }),
  });

  if (!res.ok) {
    elements.contactMessage.className = "form-note message-error";
    elements.contactMessage.textContent = res.error;
    return;
  }

  elements.contactMessage.className = "form-note message-success";
  elements.contactMessage.textContent =
    res.data?.message ||
    `Thank you, ${name}. Your enquiry has been recorded.`;
  elements.contactForm.reset();
}

function setAuthPanel(panel) {
  const activePanel =
    panel === "reset" || panel === "new-password" ? panel : "auth";
  state.authPanel = activePanel;
  const isSignedIn = Boolean(getCurrentUser());
  if (elements.authForm) elements.authForm.hidden = isSignedIn || activePanel !== "auth";
  if (elements.resetForm) elements.resetForm.hidden = isSignedIn || activePanel !== "reset";
  if (elements.newPasswordForm) {
    elements.newPasswordForm.hidden = isSignedIn || activePanel !== "new-password";
  }
}

function setAuthMessage(message, isError = false) {
  if (!elements.authMessage) return;
  if (!message) {
    elements.authMessage.className = "form-note";
    elements.authMessage.textContent = "";
    return;
  }
  elements.authMessage.className = `form-note ${isError ? "message-error" : "message-success"}`;
  elements.authMessage.textContent = message;
}

async function executePendingAction() {
  const pending = getPendingAuthAction();
  let shouldReturnToCheckout = false;
  try {
    shouldReturnToCheckout = sessionStorage.getItem(CHECKOUT_RETURN_KEY) === "1";
    sessionStorage.removeItem(CHECKOUT_RETURN_KEY);
  } catch {
    shouldReturnToCheckout = state.checkoutNeedsLogin;
  }
  state.checkoutNeedsLogin = false;

  if (!pending && shouldReturnToCheckout && state.cart.length) {
    closeAuthModal();
    if (elements.checkoutForm) {
      restoreCheckoutDraft();
      fillCheckoutFromUser({ preserveExisting: true });
      if (elements.checkoutMessage) {
        elements.checkoutMessage.className = "form-note message-success";
        elements.checkoutMessage.textContent = "You are signed in. Review your delivery details to continue.";
      }
      return;
    }
    window.location.href = ROUTES.checkout;
    return;
  }

  clearPendingAuthAction();
  closeAuthModal();

  if (!pending || !pending.type) return;

  if (pending.type === "wishlist" && pending.productId) {
    await toggleWishlist(pending.productId, pending.size || "", pending.color || "", true);
    return;
  }
  if (pending.type === "open-wishlist") {
    if (document.body.dataset.page === "wishlist") renderWishlist();
    else window.location.href = ROUTES.wishlist;
    return;
  }
  if (pending.type === "cart" && pending.productId) {
    await addToCart(pending.productId, pending.size, pending.quantity || 1, pending.color || "");
    return;
  }
  if (pending.type === "buy-now" && pending.productId) {
    await buyNow(pending.productId, pending.size, pending.quantity || 1, null, pending.color || "");
    return;
  }
  if (pending.type === "open-cart") {
    openCart();
    return;
  }
  if (pending.type === "open-cart-page") {
    if (document.body.dataset.page === "cart") renderCart();
    else window.location.href = ROUTES.cart;
    return;
  }
  if (pending.type === "move-to-cart" && pending.productId) {
    await moveWishlistToCart(pending.productId, pending.savedSize || "", pending.size, pending.color || "");
    return;
  }
  if (pending.type === "checkout") {
    if (document.body.dataset.page === "checkout") {
      restoreCheckoutDraft();
      fillCheckoutFromUser({ preserveExisting: true });
      renderCheckoutSummary();
    } else {
      window.location.href = ROUTES.checkout;
    }
    return;
  }
  if (pending.type === "account") {
    renderAccount();
    return;
  }
  if (pending.type === "orders") {
    if (document.body.dataset.page === "orders") renderCustomerOrders();
    else window.location.href = ROUTES.orders;
  }
}

function renderAccount() {
  const user = getCurrentUser();
  const loginLabel = elements.accountAction?.querySelector(".login-label");

  if (loginLabel) loginLabel.textContent = user ? "Account" : "Login";
  if (elements.accountAction) {
    elements.accountAction.setAttribute("aria-label", user ? "Open account menu" : "Login");
    elements.accountAction.setAttribute("title", user ? "My Account" : "Login");
  }

  if (user) {
    const statusMarkup = `
      <span class="status-pill">Signed in</span>
      <strong>${escapeHTML(user.email)}</strong>
    `;
    if (elements.accountStatus) {
      elements.accountStatus.hidden = false;
      elements.accountStatus.innerHTML = statusMarkup;
    }
    if (elements.accountPageStatus) elements.accountPageStatus.innerHTML = statusMarkup;
    if (elements.authModalSubtitle) elements.authModalSubtitle.textContent = "Your Vedha Varnika account is active";
    if (elements.logoutButton) elements.logoutButton.hidden = false;
    if (elements.profileActions) elements.profileActions.hidden = false;
    if (elements.accountQuickActions) elements.accountQuickActions.hidden = false;
    if (elements.accountLoginTrigger) elements.accountLoginTrigger.hidden = true;
    if (elements.accountLogoutTrigger) elements.accountLogoutTrigger.hidden = false;
    if (elements.profileMenu) {
      elements.profileMenu.innerHTML = `
        <p class="profile-menu-kicker">Signed in as</p>
        <strong>${escapeHTML(user.name)}</strong>
        <span class="profile-menu-email">${escapeHTML(user.email)}</span>
        <a href="account.html">My Account &amp; Addresses</a>
        <a href="orders.html">My Orders</a>
        <a href="wishlist.html">Wishlist</a>
        <a href="cart.html">Shopping Cart</a>
        <a href="track.html">Track Orders</a>
        <a href="checkout.html">Checkout</a>
        <button type="button" data-profile-logout>Logout</button>
      `;
      elements.profileMenu.hidden = !state.profileMenuOpen;
    }
    if (elements.authForm) elements.authForm.hidden = true;
    if (elements.resetForm) elements.resetForm.hidden = true;
    if (elements.newPasswordForm) elements.newPasswordForm.hidden = true;
    fillCheckoutFromUser({ preserveExisting: true });
  } else {
    const statusMarkup = `
      <span class="status-pill">Not signed in</span>
      <span>Login or create an account to access Wishlist, Cart, Checkout, and Order History.</span>
    `;
    if (elements.accountStatus) elements.accountStatus.hidden = true;
    if (elements.accountPageStatus) elements.accountPageStatus.innerHTML = statusMarkup;
    if (elements.authModalSubtitle) elements.authModalSubtitle.textContent = "Login or create your account";
    if (elements.logoutButton) elements.logoutButton.hidden = true;
    if (elements.profileActions) elements.profileActions.hidden = true;
    if (elements.accountQuickActions) elements.accountQuickActions.hidden = true;
    if (elements.accountLoginTrigger) elements.accountLoginTrigger.hidden = false;
    if (elements.accountLogoutTrigger) elements.accountLogoutTrigger.hidden = true;
    closeProfileMenu();
    setAuthPanel(
      state.authPanel === "reset" || state.authPanel === "new-password"
        ? state.authPanel
        : "auth",
    );
  }

  renderAccountAddresses();
  renderCustomerOrders();
}

function setAddressFormMessage(message, isError = false) {
  if (!elements.addressFormMessage) return;
  if (!message) {
    elements.addressFormMessage.className = "form-note";
    elements.addressFormMessage.textContent = "";
    return;
  }
  elements.addressFormMessage.className = `form-note ${isError ? "message-error" : "message-success"}`;
  elements.addressFormMessage.textContent = message;
}

function openAddressForm(address = null) {
  if (!elements.addressForm) return;
  const user = getCurrentUser();
  if (!user) return;
  state.editingAddressId = address?.id || "";
  elements.addressForm.hidden = false;
  elements.addressForm.elements.addressId.value = address?.id || "";
  elements.addressForm.elements.fullName.value = address?.fullName || user.name || "";
  elements.addressForm.elements.phone.value = address?.phone || user.phone || "";
  elements.addressForm.elements.houseBuilding.value = address?.houseBuilding || "";
  elements.addressForm.elements.street.value = address?.street || "";
  elements.addressForm.elements.city.value = address?.city || "";
  elements.addressForm.elements.district.value = address?.district || "";
  elements.addressForm.elements.state.value = address?.state || "";
  elements.addressForm.elements.pincode.value = address?.pincode || "";
  elements.addressForm.elements.isDefault.checked = Boolean(address?.isDefault || !addressService.getAll().length);
  if (elements.addressSaveBtn) {
    elements.addressSaveBtn.textContent = address ? "Update Address" : "Save Address";
  }
  setAddressFormMessage("");
  elements.addressForm.elements.fullName.focus();
}

function closeAddressForm() {
  if (!elements.addressForm) return;
  state.editingAddressId = "";
  elements.addressForm.reset();
  elements.addressForm.elements.addressId.value = "";
  elements.addressForm.hidden = true;
  if (elements.addressSaveBtn) elements.addressSaveBtn.textContent = "Save Address";
}

function renderAccountAddresses() {
  if (!elements.savedAddressList) return;
  const user = getCurrentUser();
  if (elements.addAddressToggle) {
    elements.addAddressToggle.hidden = !user;
  }

  if (!user) {
    closeAddressForm();
    elements.savedAddressList.innerHTML = `
      <div class="empty-state auth-gate-card">
        <p>Please login to manage your saved delivery addresses.</p>
        <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
      </div>
    `;
    return;
  }

  const addresses = addressService.getAll();
  if (!addresses.length) {
    elements.savedAddressList.innerHTML =
      '<div class="empty-state">No delivery addresses saved yet. Click "+ Add Address" to add one.</div>';
    return;
  }

  elements.savedAddressList.innerHTML = addresses
    .map(
      (addr) => `
        <article class="address-card ${addr.isDefault ? "is-default" : ""}" data-address-id="${escapeHTML(addr.id)}">
          <div class="address-card-head">
            <strong>${escapeHTML(addr.fullName)} &middot; ${escapeHTML(addr.phone)}</strong>
            ${addr.isDefault ? '<span class="status-pill">Default Delivery</span>' : ""}
          </div>
          <p>${escapeHTML(addr.houseBuilding)}, ${escapeHTML(addr.street)}</p>
          <p>${escapeHTML(addr.city)}, ${escapeHTML(addr.district)}, ${escapeHTML(addr.state)} &mdash; ${escapeHTML(addr.pincode)}</p>
          <div class="address-card-actions row-actions">
            ${addr.isDefault ? "" : `<button type="button" data-default-address="${escapeHTML(addr.id)}">Set as Default</button>`}
            <button type="button" data-edit-address="${escapeHTML(addr.id)}">Edit</button>
            <button type="button" data-delete-address="${escapeHTML(addr.id)}">Delete</button>
          </div>
        </article>
      `,
    )
    .join("");
}

async function handleAddressSubmit(event) {
  event.preventDefault();
  if (!elements.addressForm) return;
  const formData = new FormData(elements.addressForm);
  const addressId = String(formData.get("addressId") || "").trim();
  const payload = {
    fullName: String(formData.get("fullName") || "").trim(),
    phone: String(formData.get("phone") || "").trim().replace(/\s+/g, ""),
    houseBuilding: String(formData.get("houseBuilding") || "").trim(),
    street: String(formData.get("street") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    district: String(formData.get("district") || "").trim(),
    state: String(formData.get("state") || "").trim(),
    pincode: String(formData.get("pincode") || "").trim(),
    isDefault: elements.addressForm.elements.isDefault?.checked || false,
  };

  if (!payload.fullName || payload.fullName.length < 2) {
    setAddressFormMessage("Please enter the recipient's full name.", true);
    return;
  }
  if (!/^\d{10}$/.test(payload.phone)) {
    setAddressFormMessage("Enter a valid 10-digit phone number.", true);
    return;
  }
  if (!payload.houseBuilding || !payload.street || !payload.city || !payload.district || !payload.state) {
    setAddressFormMessage("Please complete House / Building, Street, City, District, and State.", true);
    return;
  }
  if (!/^\d{6}$/.test(payload.pincode)) {
    setAddressFormMessage("Enter a valid 6-digit PIN code.", true);
    return;
  }

  const res = addressId
    ? await addressService.update(addressId, payload)
    : await addressService.create(payload);

  if (!res.ok) {
    setAddressFormMessage(res.error, true);
    return;
  }

  closeAddressForm();
  setAddressFormMessage(addressId ? "Delivery address updated." : "Delivery address saved.", false);
  renderAccountAddresses();
  renderCheckoutSavedAddresses();
  fillCheckoutFromUser({ preserveExisting: true });
}

async function cancelCustomerOrder(orderNumber, reason) {
  const res = await apiRequest(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
  if (!res.ok || !res.data?.order) {
    return { ok: false, error: res.error };
  }
  const updated = res.data.order;
  state.orders = state.orders.map((item) => (item.id === updated.id ? updated : item));
  state.cancellingOrderId = "";
  await loadCatalogProducts();
  renderAll();
  return { ok: true, order: updated, message: res.data?.message || "Order cancelled." };
}

function renderCustomerOrderDetail(orders) {
  if (!elements.customerOrderDetail) return;

  const user = getCurrentUser();
  if (!user) {
    elements.customerOrderDetail.innerHTML = "";
    return;
  }

  if (!orders.length) {
    elements.customerOrderDetail.innerHTML =
      '<div class="empty-state">Your selected order details, timeline, and payment records will appear here once you place an order.</div>';
    return;
  }

  const order = orders.find((item) => item.id === state.selectedOrderId) || orders[0];
  state.selectedOrderId = order.id;

  const normalizedStatus = normalizeOrderStatus(order.status);
  const deliveryLine = order.customer?.address || formatAddressLine(order.customer);
  const eligibleToCancel =
    typeof order.canCancel === "boolean"
      ? order.canCancel
      : ["Pending", "Confirmed"].includes(normalizedStatus);
  const showCancelForm = state.cancellingOrderId === order.id && eligibleToCancel;

  let trackingLink = "";
  try {
    const url = new URL(order.trackingUrl);
    if (url.protocol === "https:") trackingLink = url.href;
  } catch {
    trackingLink = "";
  }

  elements.customerOrderDetail.innerHTML = `
    <article class="order-detail-card" id="orderDetailCard">
      <div class="order-detail-head">
        <div>
          <p class="section-kicker">Order Details</p>
          <h2>${escapeHTML(order.id)}</h2>
          <p>Placed on ${escapeHTML(formatDateTime(order.createdAt))}</p>
        </div>
        <div class="order-badges">
          <span class="status-pill ${getStatusPillVariant(normalizedStatus)}">${escapeHTML(normalizedStatus)}</span>
          <span class="status-pill ${getStatusPillVariant(order.paymentStatus)}">${escapeHTML(order.paymentMethod)}: ${escapeHTML(order.paymentStatus)}</span>
        </div>
      </div>

      ${renderOrderTimelineHtml(order)}

      <div class="order-items-detailed">${renderOrderItemsHtml(order)}</div>

      <div class="summary-list">
        <div class="summary-row"><span>Subtotal</span><strong>${formatCurrency(order.subtotal)}</strong></div>
        <div class="summary-row"><span>Shipping</span><strong>${order.shipping ? formatCurrency(order.shipping) : "Free"}</strong></div>
        <div class="summary-row"><span>Final Total</span><strong>${formatCurrency(order.total)}</strong></div>
      </div>

      <div>
        <strong>Delivery Address</strong>
        <p>${escapeHTML(order.customer?.name || "")} &middot; ${escapeHTML(order.customer?.phone || "")}</p>
        <p>${escapeHTML(deliveryLine)}</p>
      </div>

      <div>
        <strong>Payment &amp; Shipment Info</strong>
        <p>Method: ${escapeHTML(order.paymentMethod)} &mdash; Status: ${escapeHTML(order.paymentStatus)}</p>
        ${order.razorpayOrderId ? `<p>Razorpay Order ID: ${escapeHTML(order.razorpayOrderId)}</p>` : ""}
        ${order.razorpayPaymentId ? `<p>Payment ID: ${escapeHTML(order.razorpayPaymentId)}</p>` : ""}
        ${order.paymentFailureReason ? `<p>Payment Note: ${escapeHTML(order.paymentFailureReason)}</p>` : ""}
        <p>Courier: ${escapeHTML(order.courier || "Pending assignment")} &middot; Tracking ID: ${escapeHTML(order.trackingCode || "Pending assignment")}</p>
        ${trackingLink ? `<a class="text-link" href="${escapeHTML(trackingLink)}" target="_blank" rel="noopener noreferrer">Open courier tracking</a>` : ""}
      </div>

      <div class="detail-actions">
        <a class="button-secondary" href="${escapeHTML(buildOrderWhatsAppUrl(order))}" target="_blank" rel="noopener noreferrer" data-whatsapp-order>Send Order on WhatsApp</a>
        <a class="button-secondary" href="${buildTrackUrl(order.id, order.customer.email)}">Track Order</a>
        ${
          eligibleToCancel && !showCancelForm
            ? `<button class="button-secondary" type="button" data-start-cancel="${escapeHTML(order.id)}">Cancel Order</button>`
            : ""
        }
      </div>

      ${
        showCancelForm
          ? `
            <form class="order-cancel-panel" id="orderCancelForm" data-order-id="${escapeHTML(order.id)}">
              <strong>Confirm Order Cancellation</strong>
              <label>
                Reason (optional)
                <input name="reason" type="text" maxlength="200" placeholder="e.g., Ordered wrong size" />
              </label>
              <div class="detail-actions">
                <button class="button-primary" type="submit">Confirm Cancellation</button>
                <button class="button-secondary" type="button" data-abort-cancel>Keep Order</button>
              </div>
              <p class="form-note" id="orderCancelMessage" role="status"></p>
            </form>
          `
          : ""
      }
      ${
        !eligibleToCancel && normalizedStatus !== "Cancelled"
          ? '<p class="form-note">Orders in Processing, Shipped, or Delivered status cannot be cancelled self-service.</p>'
          : ""
      }
    </article>
  `;
}

function renderCustomerOrders() {
  if (!elements.customerOrders) return;

  const user = getCurrentUser();
  if (elements.ordersPageCount) {
    const totalOrders = user ? getOrdersForCurrentUser().length : 0;
    elements.ordersPageCount.textContent = `${totalOrders} ${totalOrders === 1 ? "order" : "orders"}`;
  }

  if (!user) {
    elements.customerOrders.innerHTML = `
      <div class="empty-state auth-gate-card">
        <p>Please login to view your Order History.</p>
        <button class="button-primary" type="button" data-open-auth="auth">Login / Register</button>
      </div>
    `;
    renderCustomerOrderDetail([]);
    return;
  }

  const orders = getOrdersForCurrentUser();
  if (!orders.length) {
    elements.customerOrders.innerHTML = '<div class="empty-state">No orders placed yet.</div>';
    renderCustomerOrderDetail([]);
    return;
  }

  if (!state.selectedOrderId || !orders.some((item) => item.id === state.selectedOrderId)) {
    state.selectedOrderId = orders[0].id;
  }

  const isOrdersPage = document.body.dataset.page === "orders";

  elements.customerOrders.innerHTML = orders
    .map((order) => {
      const normalizedStatus = normalizeOrderStatus(order.status);
      const isSelected = isOrdersPage && state.selectedOrderId === order.id;
      return `
        <article class="order-row ${isSelected ? "is-selected" : ""}">
          <div class="record-row-head">
            <h4>${escapeHTML(order.id)}</h4>
            <div class="order-badges">
              <span class="status-pill ${getStatusPillVariant(normalizedStatus)}">${escapeHTML(normalizedStatus)}</span>
              <span class="status-pill ${getStatusPillVariant(order.paymentStatus)}">${escapeHTML(order.paymentStatus)}</span>
            </div>
          </div>
          <p>${order.items.map((item) => `${escapeHTML(item.name)} (${escapeHTML(item.size)}) &times; ${item.quantity}`).join(", ")}</p>
          <p>${formatCurrency(order.total)} &middot; ${escapeHTML(order.paymentMethod)}</p>
          <div class="row-actions">
            ${
              isOrdersPage
                ? `<button type="button" data-view-order="${escapeHTML(order.id)}">View Details</button>`
                : `<a class="text-link" href="orders.html?order=${encodeURIComponent(order.id)}">View Details</a>`
            }
            <button type="button" data-fill-tracking="${escapeHTML(order.id)}" data-email="${escapeHTML(order.customer.email)}">Track</button>
          </div>
        </article>
      `;
    })
    .join("");

  renderCustomerOrderDetail(orders);
}

function validateAuthFields(email, password) {
  if (!email) return "Please enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  if (!password) return "Please enter your password.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return "";
}

async function handleAuthSubmit(mode = "login") {
  if (!elements.authForm) return;
  const formData = new FormData(elements.authForm);
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const validationError = validateAuthFields(email, password);

  if (validationError) {
    setAuthMessage(validationError, true);
    return;
  }

  const result = mode === "register"
    ? await authService.register({ email, password })
    : await authService.login({ email, password });

  if (!result.ok) {
    setAuthMessage(result.error, true);
    return;
  }

  elements.authForm.reset();
  const successText = mode === "register"
    ? result.emailSent
      ? "Account created. A confirmation email has been sent."
      : "Account created. Welcome to Vedha Varnika."
    : "Login successful. Welcome back to Vedha Varnika.";
  setAuthMessage(successText, false);
  announceStoreFeedback(successText);
  renderAll();
  window.setTimeout(() => executePendingAction(), 250);
}

async function handleReset(event) {
  event.preventDefault();
  if (!elements.resetForm) return;
  const email = String(new FormData(elements.resetForm).get("email") || "").trim().toLowerCase();
  const result = await authService.requestPasswordReset({ email });
  if (!result.ok) {
    setAuthMessage(result.error, true);
    return;
  }
  elements.resetForm.reset();
  setAuthMessage(result.message, false);
}

async function handleNewPasswordSubmit(event) {
  event.preventDefault();
  if (!elements.newPasswordForm) return;
  const formData = new FormData(elements.newPasswordForm);
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (password.length < 8) {
    setAuthMessage("Password must be at least 8 characters.", true);
    return;
  }
  if (password !== confirmPassword) {
    setAuthMessage("Passwords do not match.", true);
    return;
  }

  const result = await authService.resetPassword({
    token: state.pendingResetToken,
    password,
  });
  if (!result.ok) {
    setAuthMessage(result.error, true);
    return;
  }

  state.pendingResetToken = "";
  elements.newPasswordForm.reset();
  if (window.location.search.includes("resetToken=")) {
    const cleanUrl = `${window.location.pathname}${window.location.hash || ""}`;
    window.history.replaceState({}, "", cleanUrl);
  }
  setAuthMessage(result.message || "Your password has been updated.", false);
  renderAll();
  window.setTimeout(() => closeAuthModal(), 900);
}

async function handleLogout() {
  closeProfileMenu();
  closeCart();
  await authService.logout();
  setAuthMessage("You have been logged out.");
  setAuthPanel("auth");
  renderAll();
  closeAuthModal();
}

function handleProductClick(event) {
  const quickViewButton = event.target.closest("[data-quick-view]");
  const detailButton = event.target.closest("[data-detail]");
  const addButton = event.target.closest("[data-add]");
  const moveToCartButton = event.target.closest("[data-move-to-cart]");
  const wishlistButton = event.target.closest("[data-wishlist]");

  if (quickViewButton) {
    openQuickView(quickViewButton.dataset.quickView);
    return;
  }

  if (detailButton) {
    window.location.href = buildProductUrl(detailButton.dataset.detail);
    return;
  }

  if (moveToCartButton) {
    const card = moveToCartButton.closest(".product-card");
    const sizeSelect = card?.querySelector("[data-size-select]");
    const colorSelect = card?.querySelector("[data-color-select]");
    moveWishlistToCart(
      moveToCartButton.dataset.moveToCart,
      moveToCartButton.dataset.savedSize || "",
      sizeSelect?.value || moveToCartButton.dataset.size || "",
      colorSelect?.value || moveToCartButton.dataset.color || "",
      card,
    );
    return;
  }

  if (addButton) {
    addToCart(addButton.dataset.add, addButton.dataset.size);
  }

  if (wishlistButton) {
    const wishlistSize = wishlistButton.dataset.wishlistSavedSize ?? wishlistButton.dataset.wishlistSize ?? "";
    toggleWishlist(wishlistButton.dataset.wishlist, wishlistSize);
  }
}

function applyInitialPageState({ allowProductFallback = true } = {}) {
  const params = getParams();
  const category = params.get("category");
  const productId = params.get("id") || params.get("product");
  const query = params.get("q");
  const orderId = params.get("order") || params.get("orderId");
  const email = params.get("email");

  if (category && elements.categoryFilter && getCategoryFilterOptions().includes(category)) {
    elements.categoryFilter.value = category;
  }

  if (query && elements.searchInput) {
    elements.searchInput.value = query;
  }

  if (productId && getProduct(productId)) {
    state.activeProductId = productId;
    state.activeImage = "";
    state.activeSize = "";
    state.activeColor = getProduct(productId).colors[0] || "";
    state.selectedQuantity = 1;
    state.isZoomed = false;
    recordRecentlyViewed(productId);
  } else if (
    document.body.dataset.page === "product" &&
    state.products.length &&
    (!productId || allowProductFallback)
  ) {
    const fallbackId = state.products[0].id;
    state.activeProductId = fallbackId;
    state.activeImage = "";
    state.activeColor = state.products[0].colors[0] || "";
    recordRecentlyViewed(fallbackId);
  }

  if (orderId && email && elements.trackingForm) {
    elements.trackingForm.elements.orderId.value = orderId;
    elements.trackingForm.elements.email.value = email;
    const order = state.orders.find((item) => item.id.toUpperCase() === orderId.toUpperCase() && item.customer.email === email.toLowerCase());
    renderTracking(order);
  }
}

function renderAll() {
  renderFilters();
  renderCategories();
  renderMerchandising();
  renderProducts();
  renderProductDetail();
  renderRelatedProducts();
  renderRecentlyViewed();
  renderWishlist();
  renderCart();
  renderCheckoutSummary();
  renderAccount();
}

function bindEvents() {
  on(elements.menuToggle, "click", (event) => {
    event.stopPropagation();
    toggleMenu();
  });

  on(elements.mobileNav, "click", (event) => {
    if (event.target.closest("a, [data-open-auth]")) closeMenu();
  });

  on(elements.menuClose, "click", closeMenu);
  on(elements.menuBackdrop, "click", closeMenu);

  on(document, "click", (event) => {
    if (handleCoveredMenuToggle(event)) return;

    if (elements.mobileNav?.classList.contains("is-open")) {
      const clickedMenu = elements.mobileNav.contains(event.target);
      const clickedToggle = elements.menuToggle?.contains(event.target);
      if (!clickedMenu && !clickedToggle) closeMenu();
    }
    if (state.profileMenuOpen && !elements.profileMenu?.contains(event.target) && !elements.accountAction?.contains(event.target)) {
      closeProfileMenu();
    }
  });

  on(document, "keydown", (event) => {
    const menuWasOpen = elements.mobileNav?.classList.contains("is-open");
    const cartWasOpen = elements.cartDrawer?.classList.contains("is-open");
    const authWasOpen = elements.authModal?.classList.contains("is-open");
    const quickViewWasOpen = elements.quickViewModal?.classList.contains("is-open");
    const sizeGuideWasOpen = elements.sizeGuideModal?.classList.contains("is-open");

    if (event.key === "Escape") {
      if (sizeGuideWasOpen) closeSizeGuide();
      else if (quickViewWasOpen) closeQuickView();
      else if (authWasOpen) closeAuthModal();
      else if (cartWasOpen) closeCart();
      else if (menuWasOpen) closeMenu();
      else closeProfileMenu();
      return;
    }

    if (event.key !== "Tab") return;
    if (sizeGuideWasOpen) {
      trapDialogFocus(elements.sizeGuideDialog, event);
    } else if (quickViewWasOpen) {
      trapDialogFocus(elements.quickViewDialog, event);
    } else if (authWasOpen) {
      trapDialogFocus(elements.authDialog, event);
    } else if (cartWasOpen) {
      trapDialogFocus(elements.cartDrawer, event);
    } else if (menuWasOpen) {
      trapDialogFocus(elements.mobileNav, event);
    }
  });

  on(window, "storage", (event) => {
    if (event.storageArea !== localStorage || event.key !== STORAGE_KEYS.recentlyViewed) return;
    state.recentlyViewed = normalizeRecentlyViewed(loadState(STORAGE_KEYS.recentlyViewed, []));
    renderRecentlyViewed();
  });

  on(elements.heroPrevious, "click", () => showHeroSlide(-1));
  on(elements.heroNext, "click", () => showHeroSlide(1));
  elements.heroDots.forEach((dot) => {
    on(dot, "click", () => setHeroSlide(Number(dot.dataset.heroSlide)));
  });
  on(document, "visibilitychange", () => {
    if (document.hidden) stopHeroAutoplay();
    else startHeroAutoplay();
  });

  document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => scrollToSection(button.dataset.jump, button.dataset.fallback));
  });

  on(elements.searchAction, "click", () => {
    if (elements.searchInput) {
      scrollToSection("#shop");
      window.setTimeout(() => elements.searchInput.focus(), 350);
    } else {
      window.location.href = `${ROUTES.shop}#shop`;
    }
  });

  on(document, "click", (event) => {
    const authTrigger = event.target.closest("[data-open-auth]");
    if (authTrigger) {
      event.preventDefault();
      closeMenu();
      closeProfileMenu();
      const targetPanel = authTrigger.dataset.openAuth || "auth";
      if (document.body.dataset.page === "wishlist" && !getCurrentUser()) {
        savePendingAuthAction({ type: "open-wishlist" });
      } else if (document.body.dataset.page === "checkout" && !getCurrentUser()) {
        savePendingAuthAction({ type: "checkout" });
      }
      openAuthModal(targetPanel);
    }
  });

  on(elements.accountAction, "click", () => toggleProfileMenu());
  on(elements.accountLogoutTrigger, "click", handleLogout);
  on(elements.profileMenu, "click", (event) => {
    if (event.target.closest("[data-profile-logout]")) handleLogout();
    else if (event.target.closest("a")) closeProfileMenu();
  });

  elements.authCloseButtons.forEach((button) => {
    button.addEventListener("click", closeAuthModal);
  });

  elements.quickViewCloseButtons.forEach((button) => {
    button.addEventListener("click", closeQuickView);
  });

  elements.sizeGuideCloseButtons.forEach((button) => {
    button.addEventListener("click", closeSizeGuide);
  });

  on(document, "click", (event) => {
    if (event.target.closest("[data-open-size-guide]")) {
      openSizeGuide();
    }
  });

  on(elements.wishlistAction, "click", (event) => {
    if (!getCurrentUser()) {
      event.preventDefault();
      requireAuth({ type: "open-wishlist" }, "Login or create your account to view your wishlist.");
      return;
    }
    if (!elements.wishlistGrid) return;
    event.preventDefault();
    scrollToSection("#wishlist");
  });

  on(elements.categoryGrid, "click", (event) => {
    const link = event.target.closest("[data-category]");
    if (!link || !elements.categoryFilter) return;
    event.preventDefault();
    elements.categoryFilter.value = link.dataset.category;
    renderProducts();
    scrollToSection("#shop");
  });

  [elements.searchInput, elements.categoryFilter, elements.sizeFilter, elements.priceFilter, elements.sortFilter]
    .filter(Boolean)
    .forEach((control) => {
      control.addEventListener("input", renderProducts);
      control.addEventListener("change", renderProducts);
    });

  on(document, "change", (event) => {
    const colorSelect = event.target.closest("[data-color-select]");
    if (colorSelect) {
      const card = colorSelect.closest(".product-card");
      const moveButton = card?.querySelector("[data-move-to-cart]");
      if (moveButton) moveButton.dataset.color = colorSelect.value;
      return;
    }

    const sizeSelect = event.target.closest("[data-size-select]");
    if (!sizeSelect) return;
    const card = sizeSelect.closest(".product-card, .mini-product-card");
    const addButton = card?.querySelector("[data-add]");
    const moveButton = card?.querySelector("[data-move-to-cart]");
    const wishlistButton = card?.querySelector("[data-wishlist]");
    const noteEl = card?.querySelector(".card-action-note");
    if (noteEl && sizeSelect.value) {
      noteEl.className = "form-note card-action-note";
      noteEl.textContent = "";
    }
    if (addButton) {
      addButton.dataset.size = sizeSelect.value;
      addButton.disabled = !sizeSelect.value || getProduct(addButton.dataset.add)?.stock <= 0;
    }
    if (moveButton) {
      moveButton.dataset.size = sizeSelect.value;
    }
    if (wishlistButton && wishlistButton.dataset.wishlistSavedSize === undefined) {
      const isSaved = isWishlisted(wishlistButton.dataset.wishlist, sizeSelect.value);
      wishlistButton.dataset.wishlistSize = sizeSelect.value;
      wishlistButton.classList.toggle("is-active", isSaved);
      wishlistButton.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${getProduct(wishlistButton.dataset.wishlist)?.name || "product"} from wishlist`);
      if (wishlistButton.classList.contains("mini-save-button")) {
        wishlistButton.textContent = isSaved ? "Saved" : "Save";
      } else {
        wishlistButton.innerHTML = `<span aria-hidden="true">&#9825;</span>${isSaved ? "Saved" : "Save"}`;
      }
    }
  });

  on(elements.filterToggle, "click", () => {
    if (!elements.filtersPanel) return;
    const isOpen = elements.filtersPanel.classList.toggle("is-open");
    elements.filterToggle.setAttribute("aria-expanded", String(isOpen));
  });

  on(elements.clearFilters, "click", () => {
    if (elements.searchInput) elements.searchInput.value = "";
    if (elements.categoryFilter) elements.categoryFilter.value = "all";
    if (elements.sizeFilter) elements.sizeFilter.value = "all";
    if (elements.priceFilter) elements.priceFilter.value = "all";
    if (elements.sortFilter) elements.sortFilter.value = "featured";
    renderProducts();
  });

  [elements.productGrid, elements.featuredGrid, elements.newArrivalGrid, elements.bestsellerGrid, elements.wishlistGrid, elements.relatedGrid, elements.recentlyViewedGrid]
    .filter(Boolean)
    .forEach((container) => container.addEventListener("click", handleProductClick));

  [elements.productDetailMount, elements.detailSection].filter(Boolean).forEach((detailMount) => {
    on(detailMount, "click", (event) => {
      const imageButton = event.target.closest("[data-detail-image]");
      const zoomButton = event.target.closest("[data-zoom-toggle]");
      const colorButton = event.target.closest("[data-color-option]");
      const sizeButton = event.target.closest("[data-size-option]");
      const qtyDec = event.target.closest("[data-detail-qty-dec]");
      const qtyInc = event.target.closest("[data-detail-qty-inc]");
      const addButton = event.target.closest("[data-add-detail]");
      const buyButton = event.target.closest("[data-buy-now]");
      const cartButton = event.target.closest("[data-open-cart]");
      const wishlistButton = event.target.closest("[data-wishlist]");
      const product = getProduct(state.activeProductId);

      if (imageButton) {
        state.activeImage = imageButton.dataset.detailImage;
        state.isZoomed = false;
        renderProductDetail();
        return;
      }

      if (zoomButton) {
        state.isZoomed = !state.isZoomed;
        const stage = detailMount.querySelector("[data-zoom-stage]");
        const mainImg = stage?.querySelector(".detail-main-image");
        if (stage) stage.classList.toggle("is-zoomed", state.isZoomed);
        if (mainImg && !state.isZoomed) mainImg.style.transformOrigin = "center center";
        zoomButton.setAttribute("aria-pressed", String(state.isZoomed));
        zoomButton.textContent = state.isZoomed ? "Reset Zoom" : "Zoom Image";
        return;
      }

      if (colorButton) {
        state.activeColor = colorButton.dataset.colorOption;
        renderProductDetail();
        return;
      }

      if (sizeButton) {
        state.activeSize = sizeButton.dataset.sizeOption;
        renderProductDetail();
        return;
      }

      if (qtyDec && product) {
        state.selectedQuantity = Math.max(1, state.selectedQuantity - 1);
        const input = detailMount.querySelector("[data-detail-quantity]");
        if (input) input.value = state.selectedQuantity;
        return;
      }

      if (qtyInc && product) {
        state.selectedQuantity = Math.min(Math.max(product.stock, 1), state.selectedQuantity + 1);
        const input = detailMount.querySelector("[data-detail-quantity]");
        if (input) input.value = state.selectedQuantity;
        return;
      }

      if (addButton) {
        const msgEl = detailMount.querySelector("#detailActionMessage");
        if (!state.activeSize) {
          if (msgEl) {
            msgEl.className = "form-note message-error";
            msgEl.textContent = "Please choose a size before adding to cart.";
          }
          announceStoreFeedback("Choose an available size before adding to cart.");
          return;
        }
        addToCart(addButton.dataset.addDetail, state.activeSize, state.selectedQuantity, state.activeColor);
      }

      if (buyButton) {
        const msgEl = detailMount.querySelector("#detailActionMessage");
        buyNow(buyButton.dataset.buyNow, state.activeSize, state.selectedQuantity, msgEl, state.activeColor);
      }

      if (cartButton) openCart();
      if (wishlistButton) toggleWishlist(wishlistButton.dataset.wishlist, wishlistButton.dataset.wishlistSize || "", state.activeColor);
    });

    on(detailMount, "mousemove", (event) => {
      const stage = event.target.closest("[data-zoom-stage]");
      if (!stage) return;
      const img = stage.querySelector(".detail-main-image");
      if (!img) return;
      const rect = stage.getBoundingClientRect();
      const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
      img.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
    });

    on(detailMount, "mouseleave", (event) => {
      const stage = event.target.closest?.("[data-zoom-stage]");
      if (!stage || state.isZoomed) return;
      const img = stage.querySelector(".detail-main-image");
      if (img) img.style.transformOrigin = "center center";
    });

    on(detailMount, "input", (event) => {
      const quantityInput = event.target.closest("[data-detail-quantity]");
      if (!quantityInput) return;
      const product = getProduct(state.activeProductId);
      if (!product) return;
      state.selectedQuantity = Math.min(Math.max(Math.floor(Number(quantityInput.value) || 1), 1), Math.max(product.stock, 1));
      quantityInput.value = state.selectedQuantity;
    });
  });

  on(elements.quickViewBody, "click", (event) => {
    const colorButton = event.target.closest("[data-qv-color]");
    const sizeButton = event.target.closest("[data-qv-size]");
    const addButton = event.target.closest("[data-qv-add]");
    const buyButton = event.target.closest("[data-qv-buy]");
    const wishlistButton = event.target.closest("[data-qv-wishlist]");

    if (colorButton) {
      state.quickViewColor = colorButton.dataset.qvColor;
      renderQuickView();
      return;
    }

    if (sizeButton) {
      state.quickViewSize = sizeButton.dataset.qvSize;
      renderQuickView();
      return;
    }

    if (addButton) {
      const msgEl = elements.quickViewBody.querySelector("#quickViewMessage");
      if (!state.quickViewSize) {
        if (msgEl) {
          msgEl.className = "form-note message-error";
          msgEl.textContent = "Please choose a size before adding to cart.";
        }
        return;
      }
      closeQuickView();
      addToCart(addButton.dataset.qvAdd, state.quickViewSize, state.quickViewQuantity, state.quickViewColor);
      return;
    }

    if (buyButton) {
      const msgEl = elements.quickViewBody.querySelector("#quickViewMessage");
      buyNow(buyButton.dataset.qvBuy, state.quickViewSize, state.quickViewQuantity, msgEl, state.quickViewColor);
      return;
    }

    if (wishlistButton) {
      toggleWishlist(wishlistButton.dataset.qvWishlist, state.quickViewSize, state.quickViewColor);
    }
  });

  on(elements.cartButton, "click", openCart);
  on(elements.closeCart, "click", closeCart);
  on(elements.drawerBackdrop, "click", closeCart);
  on(elements.checkoutLink, "click", (event) => {
    closeCart();
    if (!getCurrentUser()) {
      event.preventDefault();
      requireAuth({ type: "checkout" }, "Login or create your account to proceed to checkout.");
    }
  });

  [elements.cartItems, elements.cartPageItems].filter(Boolean).forEach((cartContainer) => {
    on(cartContainer, "click", (event) => {
      const inc = event.target.closest("[data-cart-inc]");
      const dec = event.target.closest("[data-cart-dec]");
      const remove = event.target.closest("[data-cart-remove]");

      if (inc) updateCartItem(inc.dataset.cartInc, inc.dataset.size, inc.dataset.color || "", 1);
      if (dec) updateCartItem(dec.dataset.cartDec, dec.dataset.size, dec.dataset.color || "", -1);
      if (remove) removeCartItem(remove.dataset.cartRemove, remove.dataset.size, remove.dataset.color || "");
    });
  });

  on(elements.cartPageItems, "change", (event) => {
    const sizeSelect = event.target.closest("[data-cart-size]");
    const colorSelect = event.target.closest("[data-cart-color]");
    if (!sizeSelect && !colorSelect) return;
    const row = event.target.closest("[data-cart-row]");
    if (!row) return;
    const nextSize = row.querySelector("[data-cart-size]")?.value || row.dataset.size;
    const nextColor = row.querySelector("[data-cart-color]")?.value || row.dataset.color || "";
    updateCartItemVariant(row.dataset.productId, row.dataset.size, row.dataset.color || "", nextSize, nextColor);
  });

  on(elements.checkoutSavedAddresses, "change", (event) => {
    const radio = event.target.closest("input[name='savedAddressChoice']");
    if (!radio) return;
    state.selectedCheckoutAddressId = radio.value;
    if (radio.value === "new") {
      if (elements.checkoutForm) {
        ["houseBuilding", "street", "city", "district", "state", "pincode"].forEach((name) => {
          if (elements.checkoutForm.elements[name]) elements.checkoutForm.elements[name].value = "";
        });
      }
    } else {
      const chosen = addressService.getAll().find((addr) => addr.id === radio.value);
      if (chosen) applyAddressToCheckoutForm(chosen, true);
    }
    renderCheckoutSavedAddresses();
  });

  on(elements.addAddressToggle, "click", () => {
    if (!requireAuth({ type: "account" }, "Please login to manage delivery addresses.")) return;
    openAddressForm();
  });
  on(elements.addressCancelBtn, "click", () => {
    closeAddressForm();
    setAddressFormMessage("");
  });
  on(elements.addressForm, "submit", handleAddressSubmit);

  on(elements.savedAddressList, "click", async (event) => {
    const editBtn = event.target.closest("[data-edit-address]");
    const defaultBtn = event.target.closest("[data-default-address]");
    const deleteBtn = event.target.closest("[data-delete-address]");

    if (editBtn) {
      const addr = addressService.getAll().find((item) => item.id === editBtn.dataset.editAddress);
      if (addr) openAddressForm(addr);
      return;
    }

    if (defaultBtn) {
      const res = await addressService.setDefault(defaultBtn.dataset.defaultAddress);
      if (!res.ok) {
        setAddressFormMessage(res.error, true);
        return;
      }
      renderAccountAddresses();
      renderCheckoutSavedAddresses();
      setAddressFormMessage("Default delivery address updated.", false);
      return;
    }

    if (deleteBtn) {
      const res = await addressService.remove(deleteBtn.dataset.deleteAddress);
      if (!res.ok) {
        setAddressFormMessage(res.error, true);
        return;
      }
      if (state.editingAddressId === deleteBtn.dataset.deleteAddress) closeAddressForm();
      renderAccountAddresses();
      renderCheckoutSavedAddresses();
      setAddressFormMessage("Delivery address deleted.", false);
    }
  });

  on(elements.checkoutForm?.elements?.paymentMethod, "change", renderPaymentMethodNote);
  on(elements.checkoutForm, "submit", handleCheckout);
  on(elements.trackingForm, "submit", handleTracking);
  on(elements.contactForm, "submit", handleContactSubmit);

  on(elements.authModal, "click", (event) => {
    const tab = event.target.closest("[data-auth-panel]");
    if (tab) {
      setAuthMessage("");
      setAuthPanel(tab.dataset.authPanel);
      return;
    }
    const submitBtn = event.target.closest("[data-auth-submit]");
    if (submitBtn && submitBtn.dataset.authSubmit === "register") {
      handleAuthSubmit("register");
    }
  });

  on(elements.authForm, "submit", (event) => {
    event.preventDefault();
    handleAuthSubmit("login");
  });
  on(elements.resetForm, "submit", handleReset);
  on(elements.newPasswordForm, "submit", handleNewPasswordSubmit);
  on(elements.logoutButton, "click", handleLogout);

  on(elements.customerOrders, "click", (event) => {
    const viewButton = event.target.closest("[data-view-order]");
    if (viewButton) {
      state.selectedOrderId = viewButton.dataset.viewOrder;
      state.cancellingOrderId = "";
      renderCustomerOrders();
      return;
    }

    const button = event.target.closest("[data-fill-tracking]");
    if (!button) return;
    if (elements.trackingForm) {
      elements.trackingForm.elements.orderId.value = button.dataset.fillTracking;
      elements.trackingForm.elements.email.value = button.dataset.email;
      scrollToSection("#track");
      renderTracking(state.orders.find((order) => order.id === button.dataset.fillTracking));
      return;
    }
    window.location.href = buildTrackUrl(button.dataset.fillTracking, button.dataset.email);
  });

  on(elements.customerOrderDetail, "click", (event) => {
    const startCancel = event.target.closest("[data-start-cancel]");
    if (startCancel) {
      state.cancellingOrderId = startCancel.dataset.startCancel;
      renderCustomerOrders();
      return;
    }
    const abortCancel = event.target.closest("[data-abort-cancel]");
    if (abortCancel) {
      state.cancellingOrderId = "";
      renderCustomerOrders();
    }
  });

  on(elements.customerOrderDetail, "submit", async (event) => {
    const cancelForm = event.target.closest("#orderCancelForm");
    if (!cancelForm) return;
    event.preventDefault();
    const orderId = cancelForm.dataset.orderId;
    const reason = String(cancelForm.elements.reason?.value || "").trim();
    const msgEl = cancelForm.querySelector("#orderCancelMessage");
    const result = await cancelCustomerOrder(orderId, reason);
    if (!result.ok && msgEl) {
      msgEl.className = "form-note message-error";
      msgEl.textContent = result.error;
    }
  });

  on(elements.productReviewsSection, "submit", async (event) => {
    const reviewForm = event.target.closest("#productReviewForm");
    if (!reviewForm) return;
    event.preventDefault();
    const productId = reviewForm.dataset.reviewProduct;
    const fd = new FormData(reviewForm);
    const msgEl = reviewForm.querySelector("#productReviewMessage");
    const rating = Number(fd.get("rating") || 5);
    const title = String(fd.get("title") || "").trim();
    const comment = String(fd.get("comment") || "").trim();

    if (comment.length < 5) {
      if (msgEl) {
        msgEl.className = "form-note message-error";
        msgEl.textContent = "Please write at least 5 characters in your review.";
      }
      return;
    }

    const res = await apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: "POST",
      body: JSON.stringify({ rating, title, comment }),
    });
    if (!res.ok) {
      if (msgEl) {
        msgEl.className = "form-note message-error";
        msgEl.textContent = res.error;
      }
      return;
    }

    await loadAndRenderProductReviews(productId);
    const nextMsg = elements.productReviewsSection?.querySelector("#productReviewMessage");
    if (nextMsg) {
      nextMsg.className = "form-note message-success";
      nextMsg.textContent = res.data?.message || "Thank you for your review.";
    }
  });
}

async function init() {
  bindEvents();
  startHeroAutoplay();
  renderFilters();
  applyInitialPageState({ allowProductFallback: false });
  setAuthPanel(state.authPanel);
  renderAll();
  updateActiveNav();

  await Promise.all([loadCatalogProducts(), loadRazorpayConfig(), syncAccountSession()]);

  applyInitialPageState({ allowProductFallback: true });
  renderAll();
  restoreCheckoutDraft();
  fillCheckoutFromUser({ preserveExisting: true });

  if (window.location.hash) {
    window.setTimeout(() => scrollToSection(window.location.hash), 120);
  }

  const page = document.body.dataset.page;
  const resetTokenParam = getParams().get("resetToken");
  if (resetTokenParam && !getCurrentUser()) {
    state.pendingResetToken = resetTokenParam;
    openAuthModal("new-password", "Choose a new password for your Vedha Varnika account.");
    return;
  }

  const orderParam = getParams().get("order");
  if (orderParam) {
    state.selectedOrderId = orderParam.toUpperCase();
    renderCustomerOrders();
  }

  if (!getCurrentUser()) {
    if (page === "wishlist") {
      requireAuth({ type: "open-wishlist" }, "Login or create your account to view your wishlist.");
    } else if (page === "cart") {
      requireAuth({ type: "open-cart-page" }, "Login or create your account to view your shopping cart.");
    } else if (page === "checkout") {
      requireAuth({ type: "checkout" }, "Login or create your account to proceed to checkout.");
    } else if (page === "account") {
      requireAuth({ type: "account" }, "Login or create your account to view your account and order history.");
    } else if (page === "orders") {
      requireAuth({ type: "orders" }, "Login or create your account to view your orders.");
    } else if (getParams().get("profile") === "1") {
      openAuthModal("auth");
    }
  }
}

init();
