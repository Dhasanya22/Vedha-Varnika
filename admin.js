const ADMIN_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const ADMIN_ENQUIRY_STATUSES = ["New", "In Progress", "Resolved"];

const adminState = {
  user: null,
  activeTab: "orders",
  orders: [],
  products: [],
  enquiries: [],
  editingProductId: "",
  summary: { total: 0, pending: 0, inTransit: 0, delivered: 0, cancelled: 0 },
};

const adminEls = {
  sessionBadge: document.querySelector("#adminSessionBadge"),
  logoutBtn: document.querySelector("#adminLogoutBtn"),
  forbiddenLogoutBtn: document.querySelector("#adminForbiddenLogoutBtn"),
  userEmail: document.querySelector("#adminUserEmail"),
  loginPanel: document.querySelector("#adminLoginPanel"),
  loginForm: document.querySelector("#adminLoginForm"),
  loginMessage: document.querySelector("#adminLoginMessage"),
  forbiddenPanel: document.querySelector("#adminForbiddenPanel"),
  dashboardPanel: document.querySelector("#adminDashboardPanel"),
  tabButtons: [...document.querySelectorAll("[data-admin-tab]")],
  ordersPanel: document.querySelector("#adminOrdersPanel"),
  productsPanel: document.querySelector("#adminProductsPanel"),
  enquiriesPanel: document.querySelector("#adminEnquiriesPanel"),
  statsGrid: document.querySelector("#adminStatsGrid"),
  searchInput: document.querySelector("#adminSearchInput"),
  statusFilter: document.querySelector("#adminStatusFilter"),
  paymentFilter: document.querySelector("#adminPaymentFilter"),
  refreshBtn: document.querySelector("#adminRefreshBtn"),
  feedback: document.querySelector("#adminFeedback"),
  ordersList: document.querySelector("#adminOrdersList"),
  productForm: document.querySelector("#adminProductForm"),
  productFormTitle: document.querySelector("#adminProductFormTitle"),
  productResetBtn: document.querySelector("#adminProductResetBtn"),
  productImageFile: document.querySelector("#adminProductImageFile"),
  productFormMsg: document.querySelector("#adminProductFormMsg"),
  productsList: document.querySelector("#adminProductsList"),
  enquiryFilter: document.querySelector("#adminEnquiryFilter"),
  enquiryRefreshBtn: document.querySelector("#adminEnquiryRefreshBtn"),
  enquiryFeedback: document.querySelector("#adminEnquiryFeedback"),
  enquiriesList: document.querySelector("#adminEnquiriesList"),
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inr(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleString("en-IN");
}

function pillClass(status) {
  const lower = String(status || "").toLowerCase();
  if (lower === "cancelled" || lower === "failed") return "is-cancelled";
  if (lower === "paid" || lower === "delivered") return "is-paid";
  return "";
}

async function adminApi(path, options = {}) {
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
    const data = text ? JSON.parse(text) : null;
    return {
      ok: response.ok,
      status: response.status,
      data,
      error: data?.message || `Request failed (${response.status}).`,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Unable to connect to the Vedha Varnika backend server.",
    };
  }
}

function setAdminFeedback(message, isError = false) {
  if (!adminEls.feedback) return;
  adminEls.feedback.className = message
    ? `form-note ${isError ? "message-error" : "message-success"}`
    : "form-note";
  adminEls.feedback.textContent = message || "";
}

function renderSummaryStats() {
  if (!adminEls.statsGrid) return;
  const s = adminState.summary || {};
  adminEls.statsGrid.innerHTML = `
    <div class="admin-stat-card"><span>Total Orders</span><strong>${Number(s.total) || 0}</strong></div>
    <div class="admin-stat-card"><span>Pending / Confirmed</span><strong>${Number(s.pending) || 0}</strong></div>
    <div class="admin-stat-card"><span>Processing / Shipped</span><strong>${Number(s.inTransit) || 0}</strong></div>
    <div class="admin-stat-card"><span>Delivered</span><strong>${Number(s.delivered) || 0}</strong></div>
    <div class="admin-stat-card"><span>Cancelled</span><strong>${Number(s.cancelled) || 0}</strong></div>
  `;
}

function renderOrdersList() {
  if (!adminEls.ordersList) return;
  if (!adminState.orders.length) {
    adminEls.ordersList.innerHTML =
      '<div class="empty-state">No orders match the current filters.</div>';
    return;
  }

  adminEls.ordersList.innerHTML = adminState.orders
    .map((order) => {
      const itemsMarkup = (order.items || [])
        .map(
          (item) => `
            <div class="order-item-card">
              <img class="order-item-thumb" src="${esc(item.image || "assets/placeholder-ivory.svg")}" alt="${esc(item.name)}" />
              <div class="order-item-meta">
                <h4>${esc(item.name)}</h4>
                <p>Size: ${esc(item.size)}${item.color ? ` &middot; Colour: ${esc(item.color)}` : ""}</p>
                <p>Qty: ${Number(item.quantity) || 1} &times; ${inr(item.price)}</p>
              </div>
              <strong>${inr((Number(item.price) || 0) * (Number(item.quantity) || 1))}</strong>
            </div>
          `
        )
        .join("");

      const historyMarkup = (order.statusHistory || [])
        .slice()
        .reverse()
        .map(
          (entry) => `
            <li class="order-timeline-entry">
              <strong>${esc(entry.status)}</strong>
              <span>${esc(formatDate(entry.timestamp))}${entry.note ? ` &mdash; ${esc(entry.note)}` : ""}</span>
            </li>
          `
        )
        .join("");

      const canMarkCodPaid =
        order.paymentMethod === "Cash on Delivery" && order.paymentStatus !== "Paid";

      return `
        <article class="admin-card" data-admin-order="${esc(order.orderNumber)}">
          <div class="order-detail-head">
            <div>
              <p class="section-kicker">${esc(formatDate(order.createdAt))}</p>
              <h2>${esc(order.orderNumber)}</h2>
              <p><strong>${esc(order.customer?.name || "")}</strong> &middot; ${esc(order.customer?.email || "")} &middot; ${esc(order.customer?.phone || "")}</p>
            </div>
            <div class="order-badges">
              <span class="status-pill ${pillClass(order.status)}">${esc(order.status)}</span>
              <span class="status-pill ${pillClass(order.paymentStatus)}">${esc(order.paymentMethod)}: ${esc(order.paymentStatus)}</span>
              <strong>${inr(order.total)}</strong>
            </div>
          </div>

          <p><strong>Delivery Address:</strong> ${esc(order.customer?.address || "")}</p>
          ${
            order.razorpayOrderId || order.razorpayPaymentId
              ? `<p><strong>Razorpay Order:</strong> ${esc(order.razorpayOrderId || "N/A")} &middot; <strong>Payment ID:</strong> ${esc(order.razorpayPaymentId || "Unpaid")}</p>`
              : ""
          }

          <div class="order-items-detailed">${itemsMarkup}</div>

          ${historyMarkup ? `<ul class="order-timeline-log">${historyMarkup}</ul>` : ""}

          <form class="admin-update-form" data-order-update="${esc(order.orderNumber)}">
            <label>
              Order Status
              <select name="status">
                ${ADMIN_ORDER_STATUSES.map(
                  (status) =>
                    `<option value="${esc(status)}" ${order.status === status ? "selected" : ""}>${esc(status)}</option>`
                ).join("")}
              </select>
            </label>
            <label>
              Courier
              <input name="courier" type="text" value="${esc(order.courier || "")}" placeholder="e.g., BlueDart" />
            </label>
            <label>
              Tracking Code
              <input name="trackingCode" type="text" value="${esc(order.trackingCode || "")}" placeholder="Tracking AWB" />
            </label>
            <label>
              Tracking URL (https://)
              <input name="trackingUrl" type="url" value="${esc(order.trackingUrl || "")}" placeholder="https://..." />
            </label>
            <label>
              Status Note
              <input name="note" type="text" placeholder="Optional update note for customer" />
            </label>
            ${
              canMarkCodPaid
                ? `
                  <label class="checkout-checkbox">
                    <input name="codPaid" type="checkbox" />
                    <span>Mark COD Payment Collected (Paid)</span>
                  </label>
                `
                : "<div></div>"
            }
            <div class="detail-actions full-field">
              <button class="button-primary" type="submit">Update Order</button>
              <span class="form-note" data-row-msg role="status"></span>
            </div>
          </form>
        </article>
      `;
    })
    .join("");
}

async function fetchAdminOrders() {
  const params = new URLSearchParams();
  const q = adminEls.searchInput?.value?.trim();
  const status = adminEls.statusFilter?.value;
  const paymentStatus = adminEls.paymentFilter?.value;

  if (q) params.set("q", q);
  if (status && status !== "all") params.set("status", status);
  if (paymentStatus && paymentStatus !== "all") params.set("paymentStatus", paymentStatus);

  const query = params.toString();
  const res = await adminApi(`/api/admin/orders${query ? `?${query}` : ""}`);
  if (!res.ok) {
    setAdminFeedback(res.error, true);
    return;
  }

  adminState.orders = res.data?.orders || [];
  adminState.summary = res.data?.summary || adminState.summary;
  renderSummaryStats();
  renderOrdersList();
}

function renderAdminShell() {
  const user = adminState.user;
  const isAdmin = user?.role === "admin";

  if (adminEls.userEmail) {
    adminEls.userEmail.textContent = user ? `${user.email} (${user.role})` : "Sign in required";
  }
  if (adminEls.sessionBadge) adminEls.sessionBadge.hidden = !isAdmin;
  if (adminEls.logoutBtn) adminEls.logoutBtn.hidden = !user;

  if (adminEls.loginPanel) adminEls.loginPanel.hidden = Boolean(user);
  if (adminEls.forbiddenPanel) adminEls.forbiddenPanel.hidden = !user || isAdmin;
  if (adminEls.dashboardPanel) adminEls.dashboardPanel.hidden = !isAdmin;
  setActiveAdminTab(adminState.activeTab);
}

function setActiveAdminTab(tab) {
  const nextTab = tab === "products" || tab === "enquiries" ? tab : "orders";
  adminState.activeTab = nextTab;
  if (adminEls.ordersPanel) adminEls.ordersPanel.hidden = nextTab !== "orders";
  if (adminEls.productsPanel) adminEls.productsPanel.hidden = nextTab !== "products";
  if (adminEls.enquiriesPanel) adminEls.enquiriesPanel.hidden = nextTab !== "enquiries";

  adminEls.tabButtons.forEach((btn) => {
    const active = btn.dataset.adminTab === nextTab;
    btn.classList.toggle("is-active", active);
    btn.classList.toggle("button-primary", active);
    btn.classList.toggle("button-secondary", !active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function setFormMsg(el, message, isError = false) {
  if (!el) return;
  el.className = message
    ? `form-note ${isError ? "message-error" : "message-success"}`
    : "form-note";
  el.textContent = message || "";
}

function resetProductForm() {
  adminState.editingProductId = "";
  if (adminEls.productFormTitle) adminEls.productFormTitle.textContent = "Add New Product";
  if (!adminEls.productForm) return;
  adminEls.productForm.reset();
  adminEls.productForm.elements.id.readOnly = false;
  adminEls.productForm.elements.sizes.value = "S, M, L, XL";
  adminEls.productForm.elements.stock.value = "10";
  adminEls.productForm.elements.isNew.checked = true;
  adminEls.productForm.elements.isSample.checked = false;
  setFormMsg(adminEls.productFormMsg, "");
}

function fillProductFormForEdit(product) {
  if (!adminEls.productForm || !product) return;
  adminState.editingProductId = product.id;
  if (adminEls.productFormTitle) {
    adminEls.productFormTitle.textContent = `Edit Product: ${product.id}`;
  }
  const f = adminEls.productForm.elements;
  f.id.value = product.id || "";
  f.id.readOnly = true;
  f.name.value = product.name || "";
  f.category.value = product.category || "Kurtis";
  f.stock.value = String(product.stock ?? 0);
  f.originalPrice.value = String(product.originalPrice ?? product.sellingPrice ?? 0);
  f.sellingPrice.value = String(product.sellingPrice ?? 0);
  f.sizes.value = (product.sizes || []).join(", ");
  f.colors.value = (product.colors || []).join(", ");
  f.material.value = product.material || "";
  f.washCare.value = product.washCare || "";
  f.image.value = product.image || "";
  f.gallery.value = (product.gallery || []).join(", ");
  f.description.value = product.description || "";
  f.details.value = product.details || "";
  f.featured.checked = Boolean(product.featured);
  f.isNew.checked = Boolean(product.isNew);
  f.bestseller.checked = Boolean(product.bestseller);
  f.isSample.checked = Boolean(product.isSample);
  setFormMsg(adminEls.productFormMsg, `Editing ${product.id}. Save to apply changes.`);
  adminEls.productForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderProductsList() {
  if (!adminEls.productsList) return;
  if (!adminState.products.length) {
    adminEls.productsList.innerHTML =
      '<div class="empty-state">No products found. Add your first product above.</div>';
    return;
  }

  adminEls.productsList.innerHTML = adminState.products
    .map(
      (product) => `
        <article class="admin-card" data-admin-product="${esc(product.id)}">
          <div class="order-item-card">
            <img class="order-item-thumb" src="${esc(product.image)}" alt="${esc(product.name)}" />
            <div class="order-item-meta">
              <div class="order-badges">
                <span class="status-pill">${esc(product.id)}</span>
                <span class="status-pill">${esc(product.category)}</span>
                <span class="status-pill ${product.stock > 0 ? "is-paid" : "is-cancelled"}">Stock: ${Number(product.stock) || 0}</span>
                ${product.isSample ? '<span class="status-pill">Sample Placeholder</span>' : ""}
              </div>
              <h3>${esc(product.name)}</h3>
              <p>Price: <strong>${inr(product.sellingPrice)}</strong> ${product.originalPrice > product.sellingPrice ? `<del>${inr(product.originalPrice)}</del>` : ""} &middot; Sizes: ${esc((product.sizes || []).join(", "))}</p>
            </div>
            <div class="detail-actions">
              <button class="button-secondary" type="button" data-edit-product="${esc(product.id)}">Edit</button>
              <button class="button-secondary" type="button" data-delete-product="${esc(product.id)}">Delete</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderEnquiriesList() {
  if (!adminEls.enquiriesList) return;
  if (!adminState.enquiries.length) {
    adminEls.enquiriesList.innerHTML =
      '<div class="empty-state">No customer enquiries yet.</div>';
    return;
  }

  adminEls.enquiriesList.innerHTML = adminState.enquiries
    .map(
      (enq) => `
        <article class="admin-card" data-admin-enquiry="${esc(enq.id)}">
          <div class="order-detail-head">
            <div>
              <p class="section-kicker">${esc(formatDate(enq.createdAt))} &middot; ${esc(enq.reference)}</p>
              <h2>${esc(enq.subject)}</h2>
              <p><strong>${esc(enq.name)}</strong> &middot; ${esc(enq.email)}</p>
            </div>
            <span class="status-pill ${enq.status === "Resolved" ? "is-paid" : ""}">${esc(enq.status)}</span>
          </div>
          <p>${esc(enq.message)}</p>
          <form class="admin-update-form" data-enquiry-update="${esc(enq.id)}">
            <label>
              Status
              <select name="status">
                ${ADMIN_ENQUIRY_STATUSES.map(
                  (st) => `<option value="${esc(st)}" ${enq.status === st ? "selected" : ""}>${esc(st)}</option>`
                ).join("")}
              </select>
            </label>
            <label class="full-field">
              Internal Note
              <input name="adminNote" type="text" value="${esc(enq.adminNote || "")}" placeholder="Optional follow-up note" />
            </label>
            <div class="detail-actions full-field">
              <button class="button-primary" type="submit">Update Enquiry</button>
            </div>
          </form>
        </article>
      `
    )
    .join("");
}

async function fetchAdminProducts() {
  const res = await adminApi("/api/admin/products");
  if (!res.ok) {
    setFormMsg(adminEls.productFormMsg, res.error, true);
    return;
  }
  adminState.products = res.data?.products || [];
  renderProductsList();
}

async function fetchAdminEnquiries() {
  const status = adminEls.enquiryFilter?.value || "all";
  const query = status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const res = await adminApi(`/api/admin/enquiries${query}`);
  if (!res.ok) {
    setFormMsg(adminEls.enquiryFeedback, res.error, true);
    return;
  }
  adminState.enquiries = res.data?.enquiries || [];
  renderEnquiriesList();
}

async function syncAdminSession() {
  const res = await adminApi("/api/auth/me");
  adminState.user = res.ok && res.data?.authenticated ? res.data.user : null;
  renderAdminShell();
  if (adminState.user?.role === "admin") {
    await Promise.all([fetchAdminOrders(), fetchAdminProducts(), fetchAdminEnquiries()]);
  }
}

adminEls.loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fd = new FormData(adminEls.loginForm);
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (adminEls.loginMessage) {
    adminEls.loginMessage.className = "form-note";
    adminEls.loginMessage.textContent = "";
  }

  const res = await adminApi("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    if (adminEls.loginMessage) {
      adminEls.loginMessage.className = "form-note message-error";
      adminEls.loginMessage.textContent = res.error;
    }
    return;
  }

  adminEls.loginForm.reset();
  await syncAdminSession();
});

async function handleAdminLogout() {
  await adminApi("/api/auth/logout", { method: "POST" });
  adminState.user = null;
  adminState.orders = [];
  renderAdminShell();
}

adminEls.logoutBtn?.addEventListener("click", handleAdminLogout);
adminEls.forbiddenLogoutBtn?.addEventListener("click", handleAdminLogout);
adminEls.refreshBtn?.addEventListener("click", () => {
  setAdminFeedback("");
  fetchAdminOrders();
});

adminEls.searchInput?.addEventListener("input", fetchAdminOrders);
adminEls.statusFilter?.addEventListener("change", fetchAdminOrders);
adminEls.paymentFilter?.addEventListener("change", fetchAdminOrders);

adminEls.ordersList?.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-order-update]");
  if (!form) return;
  event.preventDefault();

  const orderNumber = form.dataset.orderUpdate;
  const msgEl = form.querySelector("[data-row-msg]");
  const fd = new FormData(form);

  const payload = {
    status: String(fd.get("status") || ""),
    courier: String(fd.get("courier") || "").trim(),
    trackingCode: String(fd.get("trackingCode") || "").trim(),
    trackingUrl: String(fd.get("trackingUrl") || "").trim(),
    note: String(fd.get("note") || "").trim(),
  };

  if (form.elements.codPaid?.checked) {
    payload.paymentStatus = "Paid";
  }

  const res = await adminApi(`/api/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    if (msgEl) {
      msgEl.className = "form-note message-error";
      msgEl.textContent = res.error;
    }
    return;
  }

  setAdminFeedback(res.data?.message || `Updated ${orderNumber}.`, false);
  await Promise.all([fetchAdminOrders(), fetchAdminProducts()]);
});

adminEls.tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveAdminTab(btn.dataset.adminTab);
    if (btn.dataset.adminTab === "products") fetchAdminProducts();
    if (btn.dataset.adminTab === "enquiries") fetchAdminEnquiries();
  });
});

adminEls.productResetBtn?.addEventListener("click", resetProductForm);

adminEls.productImageFile?.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) {
    setFormMsg(adminEls.productFormMsg, "Please choose an image smaller than 4 MB.", true);
    return;
  }
  setFormMsg(adminEls.productFormMsg, "Uploading product image...");
  const reader = new FileReader();
  reader.onload = async () => {
    const res = await adminApi("/api/admin/products/upload", {
      method: "POST",
      body: JSON.stringify({ dataUrl: reader.result }),
    });
    if (!res.ok) {
      setFormMsg(adminEls.productFormMsg, res.error, true);
      return;
    }
    if (adminEls.productForm?.elements.image) {
      adminEls.productForm.elements.image.value = res.data.url;
    }
    setFormMsg(adminEls.productFormMsg, "Image uploaded and linked to Primary Image.", false);
  };
  reader.readAsDataURL(file);
});

adminEls.productForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fd = new FormData(adminEls.productForm);
  const id = String(fd.get("id") || "").trim().toUpperCase();
  const payload = {
    id,
    name: String(fd.get("name") || "").trim(),
    category: String(fd.get("category") || "Kurtis"),
    stock: Number(fd.get("stock")),
    originalPrice: Number(fd.get("originalPrice")),
    sellingPrice: Number(fd.get("sellingPrice")),
    sizes: String(fd.get("sizes") || ""),
    colors: String(fd.get("colors") || ""),
    material: String(fd.get("material") || "").trim(),
    washCare: String(fd.get("washCare") || "").trim(),
    image: String(fd.get("image") || "").trim(),
    gallery: String(fd.get("gallery") || "").trim(),
    description: String(fd.get("description") || "").trim(),
    details: String(fd.get("details") || "").trim(),
    featured: Boolean(adminEls.productForm.elements.featured?.checked),
    isNew: Boolean(adminEls.productForm.elements.isNew?.checked),
    bestseller: Boolean(adminEls.productForm.elements.bestseller?.checked),
    isSample: Boolean(adminEls.productForm.elements.isSample?.checked),
  };

  const isEdit = Boolean(adminState.editingProductId);
  const res = await adminApi(
    isEdit
      ? `/api/admin/products/${encodeURIComponent(adminState.editingProductId)}`
      : "/api/admin/products",
    {
      method: isEdit ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    setFormMsg(adminEls.productFormMsg, res.error, true);
    return;
  }

  resetProductForm();
  setFormMsg(adminEls.productFormMsg, res.data?.message || "Product saved.", false);
  await fetchAdminProducts();
});

adminEls.productsList?.addEventListener("click", async (event) => {
  const editBtn = event.target.closest("[data-edit-product]");
  if (editBtn) {
    const prod = adminState.products.find((item) => item.id === editBtn.dataset.editProduct);
    fillProductFormForEdit(prod);
    return;
  }
  const delBtn = event.target.closest("[data-delete-product]");
  if (delBtn) {
    const id = delBtn.dataset.deleteProduct;
    const res = await adminApi(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setFormMsg(adminEls.productFormMsg, res.error, true);
      return;
    }
    if (adminState.editingProductId === id) resetProductForm();
    setFormMsg(adminEls.productFormMsg, res.data?.message || `Deleted ${id}.`, false);
    await fetchAdminProducts();
  }
});

adminEls.enquiryFilter?.addEventListener("change", fetchAdminEnquiries);
adminEls.enquiryRefreshBtn?.addEventListener("click", fetchAdminEnquiries);
adminEls.enquiriesList?.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-enquiry-update]");
  if (!form) return;
  event.preventDefault();
  const id = form.dataset.enquiryUpdate;
  const fd = new FormData(form);
  const res = await adminApi(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({
      status: String(fd.get("status") || "New"),
      adminNote: String(fd.get("adminNote") || "").trim(),
    }),
  });
  if (!res.ok) {
    setFormMsg(adminEls.enquiryFeedback, res.error, true);
    return;
  }
  setFormMsg(adminEls.enquiryFeedback, res.data?.message || "Enquiry updated.", false);
  await fetchAdminEnquiries();
});

syncAdminSession();
