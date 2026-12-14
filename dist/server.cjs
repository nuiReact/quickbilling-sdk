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

// src/server.ts
var server_exports = {};
__export(server_exports, {
  DEFAULT_API_VERSION: () => import_quickbilling_client.DEFAULT_API_VERSION,
  DEFAULT_PROXY_TOLERANCE_SECONDS: () => DEFAULT_PROXY_TOLERANCE_SECONDS,
  DEFAULT_TIMEOUT_MS: () => import_quickbilling_client.DEFAULT_TIMEOUT_MS,
  PROXY_SIGNATURE_HEADER: () => PROXY_SIGNATURE_HEADER,
  PROXY_TIMESTAMP_HEADER: () => PROXY_TIMESTAMP_HEADER,
  QuickBillingError: () => import_quickbilling_client.QuickBillingError,
  QuickBillingSDK: () => QuickBillingSDK,
  QuickBillingTimeoutError: () => import_quickbilling_client.QuickBillingTimeoutError,
  createOwnServerCheckoutHandler: () => createOwnServerCheckoutHandler,
  createQuickBillingGatewayProxy: () => createQuickBillingGatewayProxy,
  createQuickBillingServer: () => createQuickBillingServer,
  formatMinorCurrency: () => import_quickbilling_client.formatMinorCurrency,
  signGatewayProxyPayload: () => signGatewayProxyPayload,
  verifyGatewayProxySignature: () => verifyGatewayProxySignature,
  verifyWebhookSignature: () => verifyWebhookSignature
});
module.exports = __toCommonJS(server_exports);
var import_node_crypto2 = require("crypto");

// src/index.ts
var import_quickbilling_client = require("./client.cjs");
async function verifyQuickBillingWebhookSignature(params) {
  const { rawBody, timestamp, signature, secret, toleranceSeconds = 300 } = params;
  if (!timestamp || !signature || !secret || !/^\d+$/.test(timestamp.trim())) {
    return false;
  }
  const tsSeconds = Number(timestamp.trim());
  const nowSeconds = Math.floor(Date.now() / 1e3);
  if (Math.abs(nowSeconds - tsSeconds) > toleranceSeconds) {
    return false;
  }
  const provided = signature.startsWith("v1=") ? signature.slice(3) : signature;
  if (!/^[a-f0-9]{64}$/i.test(provided)) {
    return false;
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error(
      'Web Crypto API is unavailable in this runtime. Import verifyWebhookSignature from "@nuipath/quickbilling-sdk/server" on Node.js.'
    );
  }
  const encoder = new TextEncoder();
  const key = await subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const macBuffer = await subtle.sign("HMAC", key, encoder.encode(`${timestamp.trim()}.${rawBody}`));
  const computedHex = Array.from(new Uint8Array(macBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return constantTimeEqual(computedHex, provided.toLowerCase());
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
var QuickBillingSDK = class {
  client;
  pricing;
  checkout;
  coupons;
  payments;
  customers;
  subscriptions;
  entitlements;
  webhooks;
  constructor(config) {
    this.client = new import_quickbilling_client.QuickBillingClient(config);
    this.pricing = {
      getCatalogue: (productSlug, options) => this.client.getPricing(productSlug, options),
      resolveCountry: (options) => this.client.resolveCountry(options)
    };
    this.checkout = {
      createPublicSession: (input) => this.client.createPublicCheckoutSession(input),
      createSession: (input) => this.client.createIntegrationCheckoutSession(input),
      create: (input) => this.client.createDirectCheckout(input),
      createDirect: (input) => this.client.createDirectCheckout(input),
      getDirect: (checkoutId) => this.client.getDirectCheckout(checkoutId),
      getSession: (token) => this.client.getCheckoutSession(token),
      getIntegrationSession: (token) => this.client.getIntegrationCheckoutSession(token),
      applyCoupon: (token, code, opts) => this.client.applyCoupon(token, code, opts),
      removeCoupon: (token) => this.client.removeCoupon(token),
      updateCountry: (token, country) => this.client.updateCheckoutCountry(token, country),
      verify: (token) => this.client.verifyCheckoutSession(token),
      cancel: (token) => this.client.cancelCheckoutSession(token)
    };
    this.coupons = {
      validate: (input) => this.client.validateCoupon(input)
    };
    this.payments = {
      getStatus: (paymentId) => this.client.getPaymentStatus(paymentId)
    };
    this.customers = {
      link: (input) => this.client.linkCustomer(input),
      createPortalSession: (externalAccountId, ttlMinutes, options) => this.client.createPortalSession(externalAccountId, ttlMinutes, options),
      getSubscriptions: (externalAccountId, options) => this.client.getProductSubscriptions(externalAccountId, options),
      getPortalSubscriptions: () => this.client.getPortalSubscriptions()
    };
    this.subscriptions = {
      list: (externalAccountId, options) => this.client.getProductSubscriptions(externalAccountId, options),
      getCancellationEligibility: (subscriptionId, options) => this.client.getIntegrationCancellationEligibility(subscriptionId, options),
      requestCancellation: (subscriptionId, input) => this.client.requestIntegrationCancellation(subscriptionId, input),
      listCancellationRequests: (externalAccountId, options) => this.client.getIntegrationCancellationRequests(externalAccountId, options)
    };
    this.entitlements = {
      get: (productSlug, options) => this.client.getEntitlements(productSlug, options),
      getUsage: (productSlug, options) => this.client.getUsage(productSlug, options),
      recordUsage: (productSlug, input) => this.client.recordUsageEvent(productSlug, input)
    };
    this.webhooks = {
      verifySignature: (params) => verifyQuickBillingWebhookSignature(params)
    };
  }
  getApiVersion() {
    return this.client.getApiVersion();
  }
  setPortalToken(token) {
    this.client.setPortalToken(token);
  }
  clearCache() {
    this.client.clearCache();
  }
};

// src/proxy.ts
var import_node_crypto = require("crypto");
var PROXY_TIMESTAMP_HEADER = "x-quickbilling-proxy-timestamp";
var PROXY_SIGNATURE_HEADER = "x-quickbilling-proxy-signature";
var DEFAULT_PROXY_TOLERANCE_SECONDS = 300;
function signGatewayProxyPayload(params) {
  const ts = String(params.timestamp).trim();
  const digest = (0, import_node_crypto.createHmac)("sha256", params.secret).update(`${ts}.${params.rawBody}`).digest("hex");
  return `v1=${digest}`;
}
function verifyGatewayProxySignature(params) {
  const {
    rawBody,
    timestamp,
    signature,
    secret,
    toleranceSeconds = DEFAULT_PROXY_TOLERANCE_SECONDS
  } = params;
  if (!timestamp || !signature || !secret || !/^\d+$/.test(timestamp.trim())) {
    return false;
  }
  const tsSeconds = Number(timestamp.trim());
  const nowSeconds = Math.floor(Date.now() / 1e3);
  if (Math.abs(nowSeconds - tsSeconds) > toleranceSeconds) {
    return false;
  }
  const provided = signature.startsWith("v1=") ? signature.slice(3) : signature;
  if (!/^[a-f0-9]{64}$/i.test(provided)) {
    return false;
  }
  const expectedHex = (0, import_node_crypto.createHmac)("sha256", secret).update(`${timestamp.trim()}.${rawBody}`).digest("hex");
  const a = Buffer.from(expectedHex, "hex");
  const b = Buffer.from(provided.toLowerCase(), "hex");
  if (a.length !== b.length) {
    return false;
  }
  return (0, import_node_crypto.timingSafeEqual)(a, b);
}
function getHeader(headers, name) {
  const lower = name.toLowerCase();
  if (typeof Headers !== "undefined" && headers instanceof Headers) {
    return headers.get(lower) ?? "";
  }
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) {
      if (Array.isArray(v)) return v[0] ?? "";
      return v ?? "";
    }
  }
  return "";
}
function constantTimeHexEqual(aHex, bHex) {
  if (!/^[a-f0-9]+$/i.test(aHex) || !/^[a-f0-9]+$/i.test(bHex) || aHex.length !== bHex.length) {
    return false;
  }
  const a = Buffer.from(aHex.toLowerCase(), "hex");
  const b = Buffer.from(bHex.toLowerCase(), "hex");
  return a.length === b.length && (0, import_node_crypto.timingSafeEqual)(a, b);
}
function createQuickBillingGatewayProxy(config) {
  if (typeof window !== "undefined") {
    throw new Error(
      "Security violation: createQuickBillingGatewayProxy() must ONLY run on a trusted backend server."
    );
  }
  if (!config.signingSecret || !config.signingSecret.trim()) {
    throw new Error(
      "createQuickBillingGatewayProxy() requires signingSecret (QUICKBILLING_GATEWAY_PROXY_SECRET)."
    );
  }
  const fetchImpl = config.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const toleranceSeconds = config.toleranceSeconds ?? DEFAULT_PROXY_TOLERANCE_SECONDS;
  async function executeRazorpayAction(env, action, payload) {
    const creds = config.providers.razorpay;
    if (!creds?.keyId || !creds?.keySecret) {
      throw new Error("Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on merchant server.");
    }
    if (env === "sandbox" && creds.keyId.startsWith("rzp_live_")) {
      throw new Error("Live Razorpay key (rzp_live_*) cannot be used for sandbox gateway requests.");
    }
    if (env === "production" && creds.keyId.startsWith("rzp_test_")) {
      throw new Error("Test Razorpay key (rzp_test_*) cannot be used for production gateway requests.");
    }
    const authHeader = `Basic ${Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64")}`;
    const rzpFetch = async (path, init) => {
      const res = await fetchImpl(`https://api.razorpay.com/v1${path}`, {
        ...init,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: authHeader,
          ...init?.headers ?? {}
        }
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errObj = json.error ?? {};
        throw new Error(String(errObj.description || `Razorpay API error (${res.status})`));
      }
      return json;
    };
    switch (action) {
      case "test_connection": {
        await rzpFetch("/orders?count=1", { method: "GET" });
        return {
          ok: true,
          message: `Connected to Razorpay (${env}) via merchant own-server middleware. Zero credentials stored in QuickBilling.`,
          details: { provider: "razorpay", environment: env, mode: "merchant_proxy" }
        };
      }
      case "create_checkout_session": {
        const orderId = String(payload.order_id ?? "");
        const amountMinor = Number(payload.amount_minor ?? 0);
        const currency = String(payload.currency ?? "INR").toUpperCase();
        const order = await rzpFetch("/orders", {
          method: "POST",
          body: JSON.stringify({
            amount: amountMinor,
            currency,
            receipt: orderId.slice(0, 40),
            notes: {
              quickbilling_order_id: orderId,
              customer_email: String(payload.customer_email ?? "")
            }
          })
        });
        const rzpOrderId = String(order.id ?? orderId);
        return {
          gateway_order_id: rzpOrderId,
          payment_session_id: rzpOrderId,
          checkout_url: null,
          status: String(order.status ?? "created").toLowerCase(),
          client_config: {
            key_id: creds.keyId,
            // Public Key ID only — keySecret NEVER leaves your server
            order_id: rzpOrderId,
            amount_minor: Number(order.amount ?? amountMinor),
            currency: String(order.currency ?? currency).toUpperCase()
          },
          sanitized_metadata: { razorpay_order_id: rzpOrderId }
        };
      }
      case "get_payment_status": {
        const gatewayOrderId = String(payload.gateway_order_id ?? "");
        const order = await rzpFetch(`/orders/${encodeURIComponent(gatewayOrderId)}`, { method: "GET" });
        const payments = await rzpFetch(`/orders/${encodeURIComponent(gatewayOrderId)}/payments`, { method: "GET" });
        const items = Array.isArray(payments.items) ? payments.items : [];
        const latest = items[0] ?? {};
        const orderStatus = String(order.status ?? "created").toLowerCase();
        const paymentStatus = String(latest.status ?? "").toLowerCase();
        const normalized = orderStatus === "paid" || paymentStatus === "captured" ? "succeeded" : paymentStatus === "failed" ? "failed" : "pending";
        return {
          gateway_order_id: String(order.id ?? gatewayOrderId),
          gateway_payment_id: latest.id ? String(latest.id) : null,
          normalized_status: normalized,
          amount_minor: Number(latest.amount ?? order.amount ?? 0),
          currency: String(latest.currency ?? order.currency ?? "INR").toUpperCase(),
          payment_method_type: latest.method ? String(latest.method).toLowerCase() : null,
          failure_code: latest.error_code ? String(latest.error_code) : null,
          failure_message: latest.error_description ? String(latest.error_description) : null
        };
      }
      case "capture_payment": {
        const paymentId = String(payload.gateway_payment_id ?? "");
        const amountMinor = Number(payload.amount_minor ?? 0);
        const currency = String(payload.currency ?? "INR").toUpperCase();
        const cap = await rzpFetch(`/payments/${encodeURIComponent(paymentId)}/capture`, {
          method: "POST",
          body: JSON.stringify({ amount: amountMinor, currency })
        });
        return {
          gateway_order_id: String(cap.order_id ?? paymentId),
          gateway_payment_id: String(cap.id ?? paymentId),
          normalized_status: String(cap.status ?? "").toLowerCase() === "captured" ? "succeeded" : "pending",
          amount_minor: Number(cap.amount ?? amountMinor),
          currency: String(cap.currency ?? currency).toUpperCase(),
          payment_method_type: cap.method ? String(cap.method).toLowerCase() : null
        };
      }
      case "refund_payment": {
        const paymentRef = String(payload.gateway_payment_id || payload.gateway_order_id || "");
        const amountMinor = Number(payload.amount_minor ?? 0);
        const refund = await rzpFetch(`/payments/${encodeURIComponent(paymentRef)}/refund`, {
          method: "POST",
          body: JSON.stringify({
            amount: amountMinor,
            notes: {
              quickbilling_refund_id: String(payload.refund_id ?? ""),
              reason: String(payload.reason ?? "")
            }
          })
        });
        const statusRaw = String(refund.status ?? "processed").toLowerCase();
        return {
          gateway_refund_id: String(refund.id ?? payload.refund_id ?? ""),
          normalized_status: statusRaw === "processed" ? "succeeded" : statusRaw === "failed" ? "failed" : "pending",
          amount_minor: Number(refund.amount ?? amountMinor),
          currency: String(refund.currency ?? payload.currency ?? "INR").toUpperCase()
        };
      }
      default:
        throw new Error(`Action '${action}' is not yet configured in Razorpay own-server proxy.`);
    }
  }
  async function executeStripeAction(env, action, payload) {
    const creds = config.providers.stripe;
    if (!creds?.secretKey) {
      throw new Error("Stripe secretKey (STRIPE_SECRET_KEY) is not configured on merchant server.");
    }
    if (env === "sandbox" && creds.secretKey.startsWith("sk_live_")) {
      throw new Error("Live Stripe secret key (sk_live_*) cannot be used in sandbox mode.");
    }
    if (env === "production" && creds.secretKey.startsWith("sk_test_")) {
      throw new Error("Test Stripe secret key (sk_test_*) cannot be used in production mode.");
    }
    const stripeFetch = async (path, method, formParams) => {
      const res = await fetchImpl(`https://api.stripe.com/v1${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${creds.secretKey}`,
          ...formParams ? { "Content-Type": "application/x-www-form-urlencoded" } : {}
        },
        body: formParams ? formParams.toString() : void 0
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errObj = json.error ?? {};
        throw new Error(String(errObj.message || `Stripe API error (${res.status})`));
      }
      return json;
    };
    switch (action) {
      case "test_connection": {
        await stripeFetch("/balance", "GET");
        return {
          ok: true,
          message: `Connected to Stripe (${env}) via merchant own-server middleware. Zero credentials stored in QuickBilling.`,
          details: { provider: "stripe", environment: env, mode: "merchant_proxy" }
        };
      }
      case "create_checkout_session": {
        const amountMinor = Number(payload.amount_minor ?? 0);
        const currency = String(payload.currency ?? "USD").toLowerCase();
        const returnUrl = String(payload.return_url ?? "");
        const meta = payload.metadata ?? {};
        const params = new URLSearchParams();
        params.set("mode", "payment");
        params.set("success_url", returnUrl);
        params.set("cancel_url", returnUrl);
        if (payload.customer_email) params.set("customer_email", String(payload.customer_email));
        params.set("client_reference_id", String(payload.order_id ?? ""));
        params.set("line_items[0][quantity]", "1");
        params.set("line_items[0][price_data][currency]", currency);
        params.set("line_items[0][price_data][unit_amount]", String(amountMinor));
        params.set("line_items[0][price_data][product_data][name]", String(meta.item_name ?? "Subscription"));
        const session = await stripeFetch("/checkout/sessions", "POST", params);
        const csId = String(session.id ?? payload.order_id ?? "");
        return {
          gateway_order_id: csId,
          payment_session_id: csId,
          checkout_url: session.url ? String(session.url) : null,
          status: String(session.status ?? "open").toLowerCase(),
          client_config: creds.publishableKey ? { publishable_key: creds.publishableKey } : {},
          sanitized_metadata: { stripe_session_id: csId }
        };
      }
      case "get_payment_status": {
        const csId = String(payload.gateway_order_id ?? "");
        const session = await stripeFetch(`/checkout/sessions/${encodeURIComponent(csId)}`, "GET");
        const payStatus = String(session.payment_status ?? "unpaid").toLowerCase();
        const sessStatus = String(session.status ?? "open").toLowerCase();
        const normalized = payStatus === "paid" ? "succeeded" : sessStatus === "expired" ? "cancelled" : "pending";
        return {
          gateway_order_id: String(session.id ?? csId),
          gateway_payment_id: session.payment_intent ? String(session.payment_intent) : null,
          normalized_status: normalized,
          amount_minor: Number(session.amount_total ?? 0),
          currency: String(session.currency ?? "USD").toUpperCase(),
          payment_method_type: "card"
        };
      }
      case "refund_payment": {
        const params = new URLSearchParams();
        params.set("payment_intent", String(payload.gateway_payment_id || payload.gateway_order_id || ""));
        params.set("amount", String(payload.amount_minor ?? 0));
        if (payload.refund_id) params.set("metadata[quickbilling_refund_id]", String(payload.refund_id));
        const refund = await stripeFetch("/refunds", "POST", params);
        const statusRaw = String(refund.status ?? "pending").toLowerCase();
        return {
          gateway_refund_id: String(refund.id ?? payload.refund_id ?? ""),
          normalized_status: statusRaw === "succeeded" ? "succeeded" : statusRaw === "failed" ? "failed" : "pending",
          amount_minor: Number(refund.amount ?? payload.amount_minor ?? 0),
          currency: String(refund.currency ?? payload.currency ?? "USD").toUpperCase()
        };
      }
      default:
        throw new Error(`Action '${action}' is not yet configured in Stripe own-server proxy.`);
    }
  }
  async function executeCashfreeAction(env, action, payload) {
    const creds = config.providers.cashfree;
    if (!creds?.clientId || !creds?.clientSecret) {
      throw new Error("Cashfree credentials (CASHFREE_CLIENT_ID / CASHFREE_CLIENT_SECRET) are not configured on merchant server.");
    }
    const baseUrl = env === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
    const apiVersion = creds.apiVersion ?? "2025-01-01";
    const cfFetch = async (path, init) => {
      const res = await fetchImpl(`${baseUrl}${path}`, {
        ...init,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "x-client-id": creds.clientId,
          "x-client-secret": creds.clientSecret,
          "x-api-version": apiVersion,
          ...init?.headers ?? {}
        }
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(String(json.message || `Cashfree API error (${res.status})`));
      }
      return json;
    };
    switch (action) {
      case "test_connection": {
        const probeRes = await fetchImpl(`${baseUrl}/orders/qb_probe_nonexistent`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "x-client-id": creds.clientId,
            "x-client-secret": creds.clientSecret,
            "x-api-version": apiVersion
          }
        });
        if (probeRes.status === 401 || probeRes.status === 403) {
          throw new Error("Cashfree rejected CASHFREE_CLIENT_ID or CASHFREE_CLIENT_SECRET on merchant server.");
        }
        return {
          ok: true,
          message: `Connected to Cashfree (${env}) via merchant own-server middleware. Zero credentials stored in QuickBilling.`,
          details: { provider: "cashfree", environment: env, mode: "merchant_proxy" }
        };
      }
      case "create_checkout_session": {
        const orderId = String(payload.order_id ?? "");
        const amountMinor = Number(payload.amount_minor ?? 0);
        const currency = String(payload.currency ?? "INR").toUpperCase();
        const safeCustomerId = String(payload.customer_id ?? "cust_anon").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 50);
        const orderMeta = {};
        if (payload.return_url) {
          orderMeta.return_url = String(payload.return_url);
        }
        if (creds.webhookNotifyUrl) {
          orderMeta.notify_url = creds.webhookNotifyUrl;
        }
        const order = await cfFetch("/orders", {
          method: "POST",
          body: JSON.stringify({
            order_id: orderId,
            order_amount: Number((amountMinor / 100).toFixed(2)),
            order_currency: currency,
            customer_details: {
              customer_id: safeCustomerId,
              customer_email: String(payload.customer_email ?? ""),
              customer_name: String(payload.customer_name ?? "Customer"),
              customer_phone: String(payload.customer_phone || "9999999999")
            },
            ...Object.keys(orderMeta).length > 0 ? { order_meta: orderMeta } : {}
          })
        });
        const paymentSessionId = order.payment_session_id ? String(order.payment_session_id) : null;
        return {
          gateway_order_id: String(order.order_id ?? orderId),
          payment_session_id: paymentSessionId,
          checkout_url: null,
          status: String(order.order_status ?? "ACTIVE").toLowerCase(),
          client_config: { mode: env, payment_session_id: paymentSessionId },
          sanitized_metadata: { cf_order_id: order.cf_order_id ?? null }
        };
      }
      case "get_payment_status": {
        const orderId = String(payload.gateway_order_id ?? "");
        const order = await cfFetch(`/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
        let latestPayment = {};
        try {
          const paymentsRes = await fetchImpl(`${baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
            method: "GET",
            headers: {
              Accept: "application/json",
              "x-client-id": creds.clientId,
              "x-client-secret": creds.clientSecret,
              "x-api-version": apiVersion
            }
          });
          if (paymentsRes.ok) {
            const paymentsJson = await paymentsRes.json().catch(() => []);
            if (Array.isArray(paymentsJson) && paymentsJson.length > 0 && typeof paymentsJson[0] === "object" && paymentsJson[0] !== null) {
              latestPayment = paymentsJson[0];
            }
          }
        } catch {
        }
        const orderStatus = String(order.order_status ?? "ACTIVE").toUpperCase();
        const paymentStatus = String(latestPayment.payment_status ?? "").toUpperCase();
        const normalized = orderStatus === "PAID" || paymentStatus === "SUCCESS" ? "succeeded" : ["FAILED", "USER_DROPPED", "VOID"].includes(paymentStatus) ? "failed" : ["EXPIRED", "TERMINATED"].includes(orderStatus) ? "cancelled" : "pending";
        const errorDetails = latestPayment.error_details ?? {};
        return {
          gateway_order_id: String(order.order_id ?? orderId),
          gateway_payment_id: latestPayment.cf_payment_id ? String(latestPayment.cf_payment_id) : order.cf_order_id ? String(order.cf_order_id) : null,
          normalized_status: normalized,
          amount_minor: Math.round(Number(order.order_amount ?? 0) * 100),
          currency: String(order.order_currency ?? "INR").toUpperCase(),
          payment_method_type: latestPayment.payment_group ? String(latestPayment.payment_group).toLowerCase() : null,
          failure_code: errorDetails.error_code ? String(errorDetails.error_code) : null,
          failure_message: latestPayment.payment_message ? String(latestPayment.payment_message) : null
        };
      }
      case "capture_payment": {
        return executeCashfreeAction(env, "get_payment_status", {
          gateway_order_id: String(payload.gateway_order_id ?? payload.gateway_payment_id ?? "")
        });
      }
      case "refund_payment": {
        const orderId = String(payload.gateway_order_id ?? "");
        const amountMinor = Number(payload.amount_minor ?? 0);
        const refundId = String(payload.refund_id ?? `rfnd_${Date.now()}`);
        const refund = await cfFetch(`/orders/${encodeURIComponent(orderId)}/refunds`, {
          method: "POST",
          body: JSON.stringify({
            refund_id: refundId.slice(0, 40),
            refund_amount: Number((amountMinor / 100).toFixed(2)),
            refund_note: String(payload.reason ?? "Customer refund").slice(0, 100)
          })
        });
        const statusRaw = String(refund.refund_status ?? "PENDING").toUpperCase();
        return {
          gateway_refund_id: String(refund.cf_refund_id ?? refund.refund_id ?? refundId),
          normalized_status: statusRaw === "SUCCESS" ? "succeeded" : statusRaw === "CANCELLED" || statusRaw === "FAILED" ? "failed" : "pending",
          amount_minor: amountMinor,
          currency: String(payload.currency ?? "INR").toUpperCase()
        };
      }
      default:
        throw new Error(`Action '${action}' is not yet configured in Cashfree own-server proxy.`);
    }
  }
  async function handleAction(rawBody, headers) {
    const timestamp = getHeader(headers, PROXY_TIMESTAMP_HEADER);
    const signature = getHeader(headers, PROXY_SIGNATURE_HEADER);
    const valid = verifyGatewayProxySignature({
      rawBody,
      timestamp,
      signature,
      secret: config.signingSecret,
      toleranceSeconds
    });
    if (!valid) {
      return {
        status: 401,
        body: {
          error: {
            code: "INVALID_PROXY_SIGNATURE",
            message: "Invalid or expired QuickBilling gateway proxy HMAC signature."
          }
        }
      };
    }
    let envelope;
    try {
      envelope = JSON.parse(rawBody);
    } catch {
      return {
        status: 400,
        body: { error: { code: "INVALID_JSON", message: "Malformed JSON body." } }
      };
    }
    const provider = String(envelope.provider ?? "").toLowerCase();
    const env = envelope.environment === "production" ? "production" : "sandbox";
    const payload = envelope.payload ?? {};
    try {
      let data;
      if (provider === "razorpay") {
        data = await executeRazorpayAction(env, envelope.action, payload);
      } else if (provider === "stripe") {
        data = await executeStripeAction(env, envelope.action, payload);
      } else if (provider === "cashfree") {
        data = await executeCashfreeAction(env, envelope.action, payload);
      } else {
        return {
          status: 422,
          body: {
            error: {
              code: "UNSUPPORTED_PROVIDER",
              message: `Unsupported payment provider '${provider}'.`
            }
          }
        };
      }
      return { status: 200, body: { data } };
    } catch (err) {
      return {
        status: 502,
        body: {
          error: {
            code: "GATEWAY_PROXY_ERROR",
            message: err instanceof Error ? err.message : "Merchant gateway proxy error."
          }
        }
      };
    }
  }
  async function handleRequest(request) {
    const rawBody = await request.text();
    const result = await handleAction(rawBody, request.headers);
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { "Content-Type": "application/json" }
    });
  }
  function expressMiddleware() {
    return async (req, res) => {
      const rawBody = typeof req.rawBody === "string" ? req.rawBody : Buffer.isBuffer(req.rawBody) ? req.rawBody.toString("utf8") : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : typeof req.body === "string" ? req.body : JSON.stringify(req.body ?? {});
      const result = await handleAction(rawBody, req.headers);
      res.status(result.status).json(result.body);
    };
  }
  async function forwardVerifiedWebhook(params) {
    const { provider, rawBody, headers, quickBillingWebhookUrl } = params;
    let normalizedEvent;
    const decoded = JSON.parse(rawBody);
    if (provider === "razorpay") {
      const secret = config.providers.razorpay?.webhookSecret;
      const sig = getHeader(headers, "x-razorpay-signature");
      if (!secret || !sig) {
        return { status: 401, body: { error: "Missing Razorpay webhook secret or signature." } };
      }
      const expected = (0, import_node_crypto.createHmac)("sha256", secret).update(rawBody).digest("hex");
      if (!constantTimeHexEqual(expected, sig)) {
        return { status: 401, body: { error: "Invalid Razorpay webhook signature." } };
      }
      const rawType = String(decoded.event ?? "unknown").toLowerCase();
      const inner = decoded.payload ?? {};
      const payment = inner.payment?.entity ?? {};
      const order = inner.order?.entity ?? {};
      const refund = inner.refund?.entity ?? {};
      const normalizedType = rawType === "payment.captured" || rawType === "order.paid" ? "payment.succeeded" : rawType === "payment.failed" ? "payment.failed" : rawType === "refund.processed" || rawType === "refund.created" ? "payment.refunded" : "unknown";
      normalizedEvent = {
        provider_event_id: getHeader(headers, "x-razorpay-event-id") || void 0,
        raw_event_type: rawType,
        normalized_event_type: normalizedType,
        occurred_at: decoded.created_at ? new Date(Number(decoded.created_at) * 1e3).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
        gateway_order_id: payment.order_id ?? order.id ?? null,
        gateway_payment_id: payment.id ?? null,
        gateway_refund_id: refund.id ?? null,
        amount_minor: Number(payment.amount ?? order.amount ?? refund.amount ?? 0) || null,
        currency: String(payment.currency ?? order.currency ?? refund.currency ?? "INR").toUpperCase(),
        payment_method_type: payment.method ? String(payment.method).toLowerCase() : null,
        failure_reason: payment.error_description ? String(payment.error_description) : null
      };
    } else if (provider === "stripe") {
      const secret = config.providers.stripe?.webhookSecret;
      const sigHeader = getHeader(headers, "stripe-signature");
      if (!secret || !sigHeader) {
        return { status: 401, body: { error: "Missing Stripe webhook secret or Stripe-Signature header." } };
      }
      const pairs = Object.fromEntries(
        sigHeader.split(",").map((part) => {
          const idx = part.indexOf("=");
          return idx > 0 ? [part.slice(0, idx).trim(), part.slice(idx + 1).trim()] : [part.trim(), ""];
        })
      );
      const ts = pairs.t ?? "";
      const v1 = pairs.v1 ?? "";
      if (!ts || !v1 || Math.abs(Math.floor(Date.now() / 1e3) - Number(ts)) > toleranceSeconds) {
        return { status: 401, body: { error: "Expired or malformed Stripe-Signature header." } };
      }
      const expected = (0, import_node_crypto.createHmac)("sha256", secret).update(`${ts}.${rawBody}`).digest("hex");
      if (!constantTimeHexEqual(expected, v1)) {
        return { status: 401, body: { error: "Invalid Stripe webhook signature." } };
      }
      const rawType = String(decoded.type ?? "unknown").toLowerCase();
      const obj = decoded.data?.object ?? {};
      const normalizedType = rawType === "checkout.session.completed" || rawType === "checkout.session.async_payment_succeeded" ? "payment.succeeded" : rawType === "checkout.session.async_payment_failed" || rawType === "payment_intent.payment_failed" ? "payment.failed" : rawType === "charge.refunded" ? "payment.refunded" : "unknown";
      normalizedEvent = {
        provider_event_id: decoded.id ? String(decoded.id) : void 0,
        raw_event_type: rawType,
        normalized_event_type: normalizedType,
        occurred_at: decoded.created ? new Date(Number(decoded.created) * 1e3).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
        gateway_order_id: obj.id ? String(obj.id) : null,
        gateway_payment_id: obj.payment_intent ? String(obj.payment_intent) : null,
        amount_minor: typeof obj.amount_total === "number" ? obj.amount_total : null,
        currency: obj.currency ? String(obj.currency).toUpperCase() : null,
        payment_method_type: "card"
      };
    } else if (provider === "cashfree") {
      const secret = config.providers.cashfree?.webhookSecret || config.providers.cashfree?.clientSecret;
      const sig = getHeader(headers, "x-webhook-signature");
      const ts = getHeader(headers, "x-webhook-timestamp");
      if (!secret || !sig || !ts || !/^\d+$/.test(ts.trim())) {
        return { status: 401, body: { error: "Missing or invalid Cashfree webhook secret, signature, or timestamp." } };
      }
      const tsTrimmed = ts.trim();
      const tsSeconds = tsTrimmed.length > 10 ? Math.floor(Number(tsTrimmed) / 1e3) : Number(tsTrimmed);
      if (Math.abs(Math.floor(Date.now() / 1e3) - tsSeconds) > toleranceSeconds) {
        return { status: 401, body: { error: "Expired Cashfree webhook timestamp." } };
      }
      const expectedB64 = (0, import_node_crypto.createHmac)("sha256", secret).update(`${tsTrimmed}${rawBody}`).digest("base64");
      const a = Buffer.from(expectedB64, "utf8");
      const b = Buffer.from(sig.trim(), "utf8");
      if (a.length !== b.length || !(0, import_node_crypto.timingSafeEqual)(a, b)) {
        return { status: 401, body: { error: "Invalid Cashfree webhook signature." } };
      }
      const rawType = String(decoded.type ?? "unknown").toUpperCase();
      const data = decoded.data ?? {};
      const order = data.order ?? {};
      const payment = data.payment ?? {};
      const refund = data.refund ?? {};
      const normalizedType = rawType === "PAYMENT_SUCCESS_WEBHOOK" ? "payment.succeeded" : rawType === "PAYMENT_FAILED_WEBHOOK" || rawType === "PAYMENT_USER_DROPPED_WEBHOOK" ? "payment.failed" : rawType === "REFUND_STATUS_WEBHOOK" ? "payment.refunded" : "unknown";
      normalizedEvent = {
        provider_event_id: decoded.event_id ? String(decoded.event_id) : void 0,
        raw_event_type: rawType.toLowerCase(),
        normalized_event_type: normalizedType,
        occurred_at: decoded.event_time ? String(decoded.event_time) : (/* @__PURE__ */ new Date()).toISOString(),
        gateway_order_id: order.order_id ? String(order.order_id) : null,
        gateway_payment_id: payment.cf_payment_id ? String(payment.cf_payment_id) : null,
        gateway_refund_id: refund.cf_refund_id ? String(refund.cf_refund_id) : null,
        amount_minor: typeof payment.payment_amount === "number" ? Math.round(payment.payment_amount * 100) : typeof order.order_amount === "number" ? Math.round(order.order_amount * 100) : null,
        currency: String(payment.payment_currency ?? order.order_currency ?? "INR").toUpperCase(),
        payment_method_type: payment.payment_group ? String(payment.payment_group).toLowerCase() : null
      };
    } else {
      return { status: 422, body: { error: `Unsupported provider '${provider}'.` } };
    }
    const forwardBody = JSON.stringify(normalizedEvent);
    const forwardTs = Math.floor(Date.now() / 1e3);
    const forwardSig = signGatewayProxyPayload({
      rawBody: forwardBody,
      timestamp: forwardTs,
      secret: config.signingSecret
    });
    const forwardRes = await fetchImpl(quickBillingWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        [PROXY_TIMESTAMP_HEADER]: String(forwardTs),
        [PROXY_SIGNATURE_HEADER]: forwardSig
      },
      body: forwardBody
    });
    const responseJson = await forwardRes.json().catch(() => null);
    return { status: forwardRes.status, body: responseJson };
  }
  function createWebhookForwarder(provider, quickBillingWebhookUrl) {
    return async (request) => {
      const rawBody = await request.text();
      const result = await forwardVerifiedWebhook({
        provider,
        rawBody,
        headers: request.headers,
        quickBillingWebhookUrl
      });
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { "Content-Type": "application/json" }
      });
    };
  }
  return {
    handleAction,
    handleRequest,
    expressMiddleware,
    forwardVerifiedWebhook,
    createWebhookForwarder
  };
}
function createOwnServerCheckoutHandler(config) {
  if (typeof window !== "undefined") {
    throw new Error(
      "Security violation: createOwnServerCheckoutHandler() must ONLY run on a trusted backend server."
    );
  }
  async function handleRequest(request) {
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ error: { code: "INVALID_JSON", message: "Malformed checkout request JSON." } }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    try {
      const customer = await config.resolveCustomer(request, body);
      if (!customer?.externalAccountId) {
        return new Response(
          JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Authenticated customer account is required." } }),
          { status: 401, headers: { "Content-Type": "application/json" } }
        );
      }
      const created = await config.sdk.checkout.createSession({
        external_account_id: customer.externalAccountId,
        product_slug: body.product_slug ?? config.productSlug,
        plan_code: body.plan_code,
        plan_id: body.plan_id,
        billing_interval: body.billing_interval,
        billing_country: body.billing_country,
        coupon_code: body.coupon_code,
        customer_email: customer.email ?? body.customer_email,
        customer_name: customer.name ?? body.customer_name,
        customer_legal_name: customer.legalName ?? body.customer_legal_name,
        customer_phone: customer.phone ?? body.customer_phone,
        return_url: body.return_url,
        cancel_url: body.cancel_url,
        gateway_mode: "merchant_proxy",
        metadata: {
          ...body.metadata ?? {},
          initiated_via: "own_server_checkout"
        }
      });
      return new Response(
        JSON.stringify({
          data: {
            gatewayMode: "own_server",
            checkoutUrl: created.hosted_checkout_url,
            session: {
              token: created.session_token,
              hosted_checkout_url: created.hosted_checkout_url,
              currency: created.currency,
              subtotal_minor: created.subtotal_minor,
              discount_minor: created.discount_minor,
              tax_minor: created.tax_minor,
              total_minor: created.total_minor,
              gateway_provider: created.gateway_provider,
              integration_mode: created.integration_mode ?? "merchant_proxy",
              expires_at: created.expires_at
            }
          }
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      );
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status || 500 : 500;
      const message = err instanceof Error ? err.message : "Unable to start own-server checkout.";
      return new Response(
        JSON.stringify({ error: { code: "OWN_SERVER_CHECKOUT_ERROR", message } }),
        { status: status >= 400 && status < 600 ? status : 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }
  return { handleRequest };
}

// src/server.ts
function createQuickBillingServer(config) {
  if (typeof window !== "undefined") {
    throw new Error(
      "Security violation: createQuickBillingServer() must ONLY be called on a trusted backend server, never in browser code."
    );
  }
  if (!config.apiKey || !config.apiKey.trim().startsWith("qb_sec_")) {
    throw new Error(
      "A QuickBilling secret API key (qb_sec_live_* or qb_sec_test_*) is required for server SDK initialization."
    );
  }
  return new QuickBillingSDK({
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    apiVersion: config.apiVersion,
    timeoutMs: config.timeoutMs,
    cacheTtlMs: config.cacheTtlMs,
    fetchImpl: config.fetchImpl
  });
}
function verifyWebhookSignature(params) {
  const { rawBody, timestamp, signature, secret, toleranceSeconds = 300 } = params;
  if (!timestamp || !signature || !secret || !/^\d+$/.test(timestamp.trim())) {
    return false;
  }
  const tsSeconds = Number(timestamp.trim());
  const nowSeconds = Math.floor(Date.now() / 1e3);
  if (Math.abs(nowSeconds - tsSeconds) > toleranceSeconds) {
    return false;
  }
  const provided = signature.startsWith("v1=") ? signature.slice(3) : signature;
  if (!/^[a-f0-9]{64}$/i.test(provided)) {
    return false;
  }
  const expectedHex = (0, import_node_crypto2.createHmac)("sha256", secret).update(`${timestamp.trim()}.${rawBody}`).digest("hex");
  const a = Buffer.from(expectedHex, "hex");
  const b = Buffer.from(provided.toLowerCase(), "hex");
  if (a.length !== b.length) {
    return false;
  }
  return (0, import_node_crypto2.timingSafeEqual)(a, b);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_API_VERSION,
  DEFAULT_PROXY_TOLERANCE_SECONDS,
  DEFAULT_TIMEOUT_MS,
  PROXY_SIGNATURE_HEADER,
  PROXY_TIMESTAMP_HEADER,
  QuickBillingError,
  QuickBillingSDK,
  QuickBillingTimeoutError,
  createOwnServerCheckoutHandler,
  createQuickBillingGatewayProxy,
  createQuickBillingServer,
  formatMinorCurrency,
  signGatewayProxyPayload,
  verifyGatewayProxySignature,
  verifyWebhookSignature
});
