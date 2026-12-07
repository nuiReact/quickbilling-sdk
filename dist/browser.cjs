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

// src/browser.ts
var browser_exports = {};
__export(browser_exports, {
  DEFAULT_API_VERSION: () => import_quickbilling_client.DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS: () => import_quickbilling_client.DEFAULT_TIMEOUT_MS,
  QuickBillingError: () => import_quickbilling_client.QuickBillingError,
  QuickBillingTimeoutError: () => import_quickbilling_client.QuickBillingTimeoutError,
  createQuickBillingBrowser: () => createQuickBillingBrowser,
  formatMinorCurrency: () => import_quickbilling_client.formatMinorCurrency
});
module.exports = __toCommonJS(browser_exports);
var import_quickbilling_client = require("./client.cjs");
function createQuickBillingBrowser(config) {
  if (config.publishableKey && config.publishableKey.trim().startsWith("qb_sec_")) {
    throw new Error(
      "Security violation: Secret API keys (qb_sec_*) must never be used in browser applications."
    );
  }
  const client = new import_quickbilling_client.QuickBillingClient({
    baseUrl: config.baseUrl,
    publishableKey: config.publishableKey,
    portalToken: config.portalToken,
    apiVersion: config.apiVersion,
    timeoutMs: config.timeoutMs,
    cacheTtlMs: config.cacheTtlMs,
    fetchImpl: config.fetchImpl
  });
  return {
    getApiVersion: () => client.getApiVersion(),
    setPortalToken: (token) => client.setPortalToken(token),
    clearCache: () => client.clearCache(),
    pricing: {
      getCatalogue: (productSlug, options) => client.getPricing(productSlug, options),
      resolveCountry: (options) => client.resolveCountry(options)
    },
    checkout: {
      createPublicSession: (input) => client.createPublicCheckoutSession(input),
      getSession: (token) => client.getCheckoutSession(token),
      applyCoupon: (token, code, opts) => client.applyCoupon(token, code, opts),
      removeCoupon: (token) => client.removeCoupon(token),
      updateCountry: (token, country) => client.updateCheckoutCountry(token, country),
      verify: (token) => client.verifyCheckoutSession(token),
      cancel: (token) => client.cancelCheckoutSession(token)
    },
    coupons: {
      validate: (input) => client.validateCoupon(input)
    },
    portal: {
      getSubscriptions: () => client.getPortalSubscriptions(),
      getEntitlements: (productSlug, options) => client.getEntitlements(productSlug, options),
      getUsage: (productSlug) => client.getUsage(productSlug),
      getCancellationEligibility: (subscriptionId) => client.getCancellationEligibility(subscriptionId),
      requestCancellation: (subscriptionId, input) => client.requestSubscriptionCancellation(subscriptionId, input),
      getCancellationRequests: () => client.getPortalCancellationRequests(),
      getRefundReceiptPdfUrl: (invoiceId, creditNoteId) => client.getPortalRefundReceiptPdfUrl(invoiceId, creditNoteId)
    },
    subscriptions: {
      list: () => client.getPortalSubscriptions(),
      getCancellationEligibility: (subscriptionId) => client.getCancellationEligibility(subscriptionId),
      requestCancellation: (subscriptionId, input) => client.requestSubscriptionCancellation(subscriptionId, input),
      listCancellationRequests: () => client.getPortalCancellationRequests()
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  QuickBillingError,
  QuickBillingTimeoutError,
  createQuickBillingBrowser,
  formatMinorCurrency
});
