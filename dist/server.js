// src/server.ts
import { createHmac, timingSafeEqual } from "crypto";

// src/index.ts
import {
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  QuickBillingClient,
  QuickBillingError,
  QuickBillingTimeoutError,
  formatMinorCurrency,
  normalizeApiBaseUrl
} from "./client.js";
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
    this.client = new QuickBillingClient(config);
    this.pricing = {
      getCatalogue: (productSlug, options) => this.client.getPricing(productSlug, options),
      resolveCountry: (options) => this.client.resolveCountry(options)
    };
    this.checkout = {
      createPublicSession: (input) => this.client.createPublicCheckoutSession(input),
      createSession: (input) => this.client.createIntegrationCheckoutSession(input),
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
  const expectedHex = createHmac("sha256", secret).update(`${timestamp.trim()}.${rawBody}`).digest("hex");
  const a = Buffer.from(expectedHex, "hex");
  const b = Buffer.from(provided.toLowerCase(), "hex");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
export {
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  QuickBillingError,
  QuickBillingSDK,
  QuickBillingTimeoutError,
  createQuickBillingServer,
  formatMinorCurrency,
  verifyWebhookSignature
};
