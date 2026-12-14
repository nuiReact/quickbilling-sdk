"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_API_VERSION: () => DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS: () => DEFAULT_TIMEOUT_MS,
  QuickBillingClient: () => QuickBillingClient,
  QuickBillingError: () => QuickBillingError,
  QuickBillingTimeoutError: () => QuickBillingTimeoutError,
  formatMinorCurrency: () => formatMinorCurrency,
  normalizeApiBaseUrl: () => normalizeApiBaseUrl
});
module.exports = __toCommonJS(index_exports);

// src/client.ts
var QuickBillingError = class extends Error {
  constructor(message, status, code = "QUICKBILLING_ERROR", details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.name = "QuickBillingError";
  }
  status;
  code;
  details;
};
var QuickBillingTimeoutError = class extends QuickBillingError {
  constructor(timeoutMs) {
    super(
      `QuickBilling API request timed out after ${timeoutMs}ms.`,
      408,
      "REQUEST_TIMEOUT"
    );
    this.name = "QuickBillingTimeoutError";
  }
};
var DEFAULT_API_VERSION = "2026-05";
var DEFAULT_TIMEOUT_MS = 15e3;
var QuickBillingClient = class {
  baseUrl;
  publishableKey;
  apiKey;
  portalToken;
  apiVersion;
  timeoutMs;
  cacheTtlMs;
  fetchImpl;
  cache = /* @__PURE__ */ new Map();
  constructor(config) {
    if (config.apiKey && typeof window !== "undefined") {
      throw new Error(
        "Security violation: QuickBilling secret apiKey must NEVER be used in browser code. Use publishableKey + authenticated portalToken instead."
      );
    }
    if (config.publishableKey && config.publishableKey.trim().startsWith("qb_sec_")) {
      throw new Error(
        "Security violation: Secret API keys (qb_sec_*) must not be passed as publishableKey."
      );
    }
    this.baseUrl = normalizeApiBaseUrl(config.baseUrl);
    this.publishableKey = config.publishableKey;
    this.apiKey = config.apiKey;
    this.portalToken = config.portalToken;
    this.apiVersion = config.apiVersion ?? DEFAULT_API_VERSION;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.cacheTtlMs = config.cacheTtlMs ?? 3e4;
    this.fetchImpl = config.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }
  getApiVersion() {
    return this.apiVersion;
  }
  setPortalToken(token) {
    this.portalToken = token;
    this.clearCache();
  }
  clearCache() {
    this.cache.clear();
  }
  // ---- Public / Browser-Safe APIs ----
  async getPricing(productSlug, options) {
    const params = new URLSearchParams();
    if (options?.country) params.set("country", options.country);
    if (options?.env) params.set("env", options.env);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const path = options?.workspaceSlug ? `/public/${encodeURIComponent(options.workspaceSlug)}/${encodeURIComponent(productSlug)}/pricing${qs}` : `/public/products/${encodeURIComponent(productSlug)}/pricing${qs}`;
    const cacheKey = `pricing:${path}`;
    if (!options?.bypassCache) {
      const hit = this.getCached(cacheKey);
      if (hit) return hit;
    }
    const data = await this.request(path, {
      auth: "publishable"
    });
    this.setCached(cacheKey, data);
    return data;
  }
  async resolveCountry(options) {
    const params = new URLSearchParams();
    if (options?.product) params.set("product", options.product);
    if (options?.country) params.set("country", options.country);
    const qs = params.toString();
    return this.request(`/public/resolve-country${qs ? `?${qs}` : ""}`, { auth: "publishable" });
  }
  async createPublicCheckoutSession(input) {
    return this.request("/checkout/sessions", {
      method: "POST",
      auth: "publishable",
      body: input
    });
  }
  async getCheckoutSession(sessionToken) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}`,
      { auth: "none" }
    );
  }
  async updateCheckoutCountry(sessionToken, billingCountry) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}/country`,
      {
        method: "PUT",
        auth: "none",
        body: { billing_country: billingCountry }
      }
    );
  }
  async applyCoupon(sessionToken, couponCode, options) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}/coupon`,
      {
        method: "POST",
        auth: "none",
        body: {
          coupon_code: couponCode,
          customer_email: options?.customerEmail
        }
      }
    );
  }
  async removeCoupon(sessionToken) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}/coupon`,
      {
        method: "DELETE",
        auth: "none"
      }
    );
  }
  async verifyCheckoutSession(sessionToken) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}/verify`,
      { auth: "none" }
    );
  }
  async cancelCheckoutSession(sessionToken) {
    return this.request(
      `/checkout/sessions/${encodeURIComponent(sessionToken)}/cancel`,
      { method: "POST", auth: "none" }
    );
  }
  /**
   * Validates a coupon against product/plan/interval/country and returns exact server-computed totals.
   * Automatically uses `/integration/coupons/validate` when initialized with a server `apiKey`,
   * or `/checkout/coupons/validate` with `publishableKey` in browser contexts.
   */
  async validateCoupon(input) {
    if (this.apiKey) {
      return this.request("/integration/coupons/validate", {
        method: "POST",
        auth: "server",
        body: input
      });
    }
    return this.request("/checkout/coupons/validate", {
      method: "POST",
      auth: "publishable",
      body: input
    });
  }
  // ---- Authenticated Customer Portal / SDK Context APIs ----
  async getEntitlements(productSlug, options) {
    const params = new URLSearchParams();
    if (options?.externalAccountId) params.set("external_account_id", options.externalAccountId);
    if (options?.fresh) params.set("fresh", "1");
    const qs = params.toString();
    const cacheKey = `entitlements:${productSlug}:${options?.externalAccountId ?? "portal"}`;
    if (!options?.fresh) {
      const hit = this.getCached(cacheKey);
      if (hit) return hit;
    }
    const data = await this.request(
      `/entitlements/${encodeURIComponent(productSlug)}${qs ? `?${qs}` : ""}`,
      { auth: this.apiKey ? "server" : "portal" }
    );
    this.setCached(cacheKey, data);
    return data;
  }
  async getUsage(productSlug, options) {
    const qs = options?.externalAccountId ? `?external_account_id=${encodeURIComponent(options.externalAccountId)}` : "";
    return this.request(
      `/entitlements/${encodeURIComponent(productSlug)}/usage${qs}`,
      { auth: this.apiKey ? "server" : "portal" }
    );
  }
  async getPortalSubscriptions() {
    return this.request("/portal/subscriptions", { auth: "portal" });
  }
  /**
   * Evaluates server-side 14-day trial/cancellation & refund eligibility for a customer subscription.
   */
  async getCancellationEligibility(subscriptionId) {
    return this.request(
      `/portal/subscriptions/${encodeURIComponent(subscriptionId)}/cancellation-eligibility`,
      { auth: "portal" }
    );
  }
  /**
   * Submits a 14-day cancellation request from a customer's Settings page for QuickBilling admin review.
   */
  async requestSubscriptionCancellation(subscriptionId, input) {
    return this.request(
      `/portal/subscriptions/${encodeURIComponent(subscriptionId)}/cancellation-requests`,
      {
        method: "POST",
        auth: "portal",
        body: {
          reason: input?.reason?.trim() || void 0
        }
      }
    );
  }
  async getPortalCancellationRequests() {
    return this.request("/portal/cancellation-requests", { auth: "portal" });
  }
  getPortalRefundReceiptPdfUrl(invoiceId, creditNoteId) {
    return `${this.baseUrl}/portal/invoices/${encodeURIComponent(invoiceId)}/credit-notes/${encodeURIComponent(creditNoteId)}/pdf`;
  }
  // ---- Server-to-Server Integration APIs (requires secret apiKey) ----
  async linkCustomer(input) {
    return this.request("/integration/customers/link", {
      method: "POST",
      auth: "server",
      body: input
    });
  }
  async createIntegrationCheckoutSession(input) {
    return this.request("/integration/checkout-sessions", {
      method: "POST",
      auth: "server",
      body: input
    });
  }
  async getIntegrationCheckoutSession(sessionToken) {
    return this.request(
      `/integration/checkout-sessions/${encodeURIComponent(sessionToken)}`,
      { auth: "server" }
    );
  }
  async getPaymentStatus(paymentId) {
    return this.request(
      `/integration/payments/${encodeURIComponent(paymentId)}`,
      { auth: "server" }
    );
  }
  async createPortalSession(externalAccountId, ttlMinutes, options) {
    return this.request("/integration/portal-sessions", {
      method: "POST",
      auth: "server",
      body: {
        external_account_id: externalAccountId,
        ttl_minutes: ttlMinutes,
        product_slug: options?.productSlug
      }
    });
  }
  async getProductSubscriptions(externalAccountId, options) {
    const qs = options?.productSlug ? `?product_slug=${encodeURIComponent(options.productSlug)}` : "";
    return this.request(
      `/integration/subscriptions/${encodeURIComponent(externalAccountId)}${qs}`,
      { auth: "server" }
    );
  }
  /**
   * Server-side 14-day cancellation & refund eligibility check (requires qb_sec_* apiKey).
   */
  async getIntegrationCancellationEligibility(subscriptionId, options) {
    const params = new URLSearchParams();
    if (options?.externalAccountId) params.set("external_account_id", options.externalAccountId);
    if (options?.productSlug) params.set("product_slug", options.productSlug);
    const qs = params.toString();
    return this.request(
      `/integration/subscriptions/${encodeURIComponent(subscriptionId)}/cancellation-eligibility${qs ? `?${qs}` : ""}`,
      { auth: "server" }
    );
  }
  /**
   * Server-side 14-day cancellation request submission (requires qb_sec_* apiKey).
   */
  async requestIntegrationCancellation(subscriptionId, input) {
    return this.request(
      `/integration/subscriptions/${encodeURIComponent(subscriptionId)}/cancellation-requests`,
      {
        method: "POST",
        auth: "server",
        body: input
      }
    );
  }
  async getIntegrationCancellationRequests(externalAccountId, options) {
    const qs = options?.productSlug ? `?product_slug=${encodeURIComponent(options.productSlug)}` : "";
    return this.request(
      `/integration/cancellation-requests/${encodeURIComponent(externalAccountId)}${qs}`,
      { auth: "server" }
    );
  }
  async recordUsageEvent(productSlug, input) {
    return this.request(`/usage/${encodeURIComponent(productSlug)}/events`, {
      method: "POST",
      auth: "server",
      body: input
    });
  }
  /**
   * Creates an ad hoc Direct Checkout session without requiring a catalog product or pricing plan.
   * Server-only: requires a workspace secret `apiKey` (`qb_sec_*`).
   */
  async createDirectCheckout(input) {
    const trimmedName = typeof input?.name === "string" ? input.name.trim() : "";
    if (!trimmedName || trimmedName.length < 2) {
      throw new QuickBillingError(
        "Direct Checkout requires a product or service name (at least 2 characters).",
        422,
        "VALIDATION_ERROR",
        { name: ["Product or service name is required."] }
      );
    }
    const rawAmount = input.amount_minor ?? input.amountMinor ?? input.amount;
    if (typeof rawAmount !== "number" || !Number.isSafeInteger(rawAmount) || rawAmount <= 0) {
      throw new QuickBillingError(
        "Direct Checkout amount must be a positive integer in minor currency units.",
        422,
        "VALIDATION_ERROR",
        { amount: ["Amount must be a positive integer in minor currency units."] }
      );
    }
    const country = typeof input.country === "string" ? input.country.trim().toUpperCase() : "";
    if (!/^[A-Z]{2}$/.test(country)) {
      throw new QuickBillingError(
        "Direct Checkout country must be a valid 2-letter ISO country code.",
        422,
        "VALIDATION_ERROR",
        { country: ["Valid ISO-3166 alpha-2 country code is required."] }
      );
    }
    const currency = typeof input.currency === "string" && input.currency.trim() !== "" ? input.currency.trim().toUpperCase() : void 0;
    if (currency !== void 0 && !/^[A-Z]{3}$/.test(currency)) {
      throw new QuickBillingError(
        "Direct Checkout currency must be a valid 3-letter ISO currency code.",
        422,
        "VALIDATION_ERROR",
        { currency: ["Valid ISO-4217 currency code is required."] }
      );
    }
    const idempotencyKey = input.idempotency_key ?? input.idempotencyKey;
    const raw = await this.request(
      "/checkout/direct",
      {
        method: "POST",
        auth: "server",
        idempotencyKey,
        body: {
          name: trimmedName,
          description: input.description,
          amount_minor: rawAmount,
          country,
          currency,
          customer: input.customer,
          success_url: input.success_url ?? input.successUrl ?? input.return_url,
          cancel_url: input.cancel_url ?? input.cancelUrl,
          expires_in_minutes: input.expires_in_minutes ?? input.expiresInMinutes,
          gateway_mode: input.gateway_mode ?? input.gatewayMode,
          metadata: input.metadata,
          idempotency_key: idempotencyKey
        }
      }
    );
    return hydrateDirectCheckoutResponse(raw);
  }
  /**
   * Fetches an existing Direct Checkout session and its settled payment / invoice status.
   * Server-only: requires a workspace secret `apiKey` (`qb_sec_*`).
   */
  async getDirectCheckout(checkoutId) {
    const trimmed = typeof checkoutId === "string" ? checkoutId.trim() : "";
    if (!trimmed) {
      throw new QuickBillingError(
        "checkoutId is required.",
        422,
        "VALIDATION_ERROR",
        { checkoutId: ["checkoutId is required."] }
      );
    }
    const raw = await this.request(
      `/checkout/direct/${encodeURIComponent(trimmed)}`,
      { auth: "server" }
    );
    return hydrateDirectCheckoutResponse(raw);
  }
  async request(path, options) {
    const headers = {
      Accept: "application/json",
      "X-QuickBilling-Api-Version": this.apiVersion
    };
    if (options.body !== void 0) {
      headers["Content-Type"] = "application/json";
    }
    if (options.idempotencyKey) {
      headers["Idempotency-Key"] = options.idempotencyKey;
    }
    if (options.auth === "publishable" && this.publishableKey) {
      headers["X-QuickBilling-Publishable-Key"] = this.publishableKey;
    } else if (options.auth === "portal") {
      if (!this.portalToken) {
        throw new QuickBillingError(
          "Customer portal token is required for protected billing requests.",
          401,
          "PORTAL_TOKEN_MISSING"
        );
      }
      headers.Authorization = `Bearer ${this.portalToken}`;
    } else if (options.auth === "server") {
      if (!this.apiKey) {
        throw new QuickBillingError(
          "Server API key is required for integration requests.",
          401,
          "API_KEY_MISSING"
        );
      }
      headers["X-QuickBilling-Api-Key"] = this.apiKey;
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : void 0;
    let timer;
    if (controller && this.timeoutMs > 0) {
      timer = setTimeout(() => controller.abort(), this.timeoutMs);
    }
    try {
      const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method: options.method ?? "GET",
        headers,
        body: options.body !== void 0 ? JSON.stringify(options.body) : void 0,
        signal: controller?.signal
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new QuickBillingError(
          json?.error?.message || json?.message || `QuickBilling API error (${res.status})`,
          res.status,
          json?.error?.code || "API_ERROR",
          json?.error?.details
        );
      }
      return json?.data ?? json;
    } catch (err) {
      if (err instanceof QuickBillingError) {
        throw err;
      }
      if (err instanceof Error && err.name === "AbortError") {
        throw new QuickBillingTimeoutError(this.timeoutMs);
      }
      throw new QuickBillingError(
        err instanceof Error ? err.message : "Network error communicating with QuickBilling API.",
        0,
        "NETWORK_ERROR"
      );
    } finally {
      if (timer !== void 0) {
        clearTimeout(timer);
      }
    }
  }
  getCached(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }
  setCached(key, value) {
    if (this.cacheTtlMs <= 0) return;
    this.cache.set(key, { value, expiresAt: Date.now() + this.cacheTtlMs });
  }
};
function normalizeApiBaseUrl(raw) {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/api/v1")) return trimmed;
  if (trimmed.endsWith("/api")) return `${trimmed}/v1`;
  return trimmed;
}
function hydrateDirectCheckoutResponse(raw) {
  return {
    ...raw,
    checkoutId: raw.checkout_id,
    checkoutUrl: raw.checkout_url,
    amountMinor: raw.amount_minor,
    totalMinor: raw.total_minor,
    successUrl: raw.success_url,
    cancelUrl: raw.cancel_url,
    expiresAt: raw.expires_at
  };
}
function formatMinorCurrency(amountMinor, currency) {
  const code = currency.toUpperCase();
  const exp = ["JPY", "KRW", "VND"].includes(code) ? 0 : ["KWD", "BHD", "OMR"].includes(code) ? 3 : 2;
  const symbols = { INR: "\u20B9", USD: "$", EUR: "\u20AC", GBP: "\xA3", JPY: "\xA5" };
  const symbol = symbols[code] ?? `${code} `;
  const neg = amountMinor < 0 ? "-" : "";
  const digits = String(Math.abs(Math.trunc(amountMinor)));
  if (exp === 0) return `${neg}${symbol}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  const padded = digits.padStart(exp + 1, "0");
  const whole = padded.slice(0, -exp);
  const frac = padded.slice(-exp);
  const grouped = code === "INR" && whole.length > 3 ? `${whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${whole.slice(-3)}` : whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg}${symbol}${grouped}${/^0+$/.test(frac) ? "" : `.${frac}`}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  QuickBillingClient,
  QuickBillingError,
  QuickBillingTimeoutError,
  formatMinorCurrency,
  normalizeApiBaseUrl
});
