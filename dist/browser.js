// src/browser.ts
import {
  QuickBillingClient,
  QuickBillingError,
  QuickBillingTimeoutError,
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  formatMinorCurrency
} from "./client.js";
function createQuickBillingBrowser(config) {
  if (config.publishableKey && config.publishableKey.trim().startsWith("qb_sec_")) {
    throw new Error(
      "Security violation: Secret API keys (qb_sec_*) must never be used in browser applications."
    );
  }
  const client = new QuickBillingClient({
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
export {
  DEFAULT_API_VERSION,
  DEFAULT_TIMEOUT_MS,
  QuickBillingError,
  QuickBillingTimeoutError,
  createQuickBillingBrowser,
  formatMinorCurrency
};
