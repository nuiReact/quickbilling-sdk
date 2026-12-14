'use client';
"use strict";
"use client";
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
  BillingIntervalSelector: () => BillingIntervalSelector,
  BillingPortalButton: () => BillingPortalButton,
  CancelSubscriptionButton: () => CancelSubscriptionButton,
  CheckoutButton: () => CheckoutButton,
  FeatureGate: () => FeatureGate,
  PricingCard: () => PricingCard,
  PricingTable: () => PricingTable,
  QuickBillingError: () => import_quickbilling_client4.QuickBillingError,
  QuickBillingProvider: () => QuickBillingProvider,
  QuickBillingTimeoutError: () => import_quickbilling_client4.QuickBillingTimeoutError,
  SubscriptionDetails: () => SubscriptionDetails,
  SubscriptionStatus: () => SubscriptionStatus,
  UpgradePrompt: () => UpgradePrompt,
  UsageIndicator: () => UsageIndicator,
  formatMinorCurrency: () => import_quickbilling_client4.formatMinorCurrency,
  isCoordinateInIndiaFallback: () => isCoordinateInIndiaFallback,
  resolveCountryFromCoordinates: () => resolveCountryFromCoordinates,
  useCancellation: () => useCancellation,
  useCheckout: () => useCheckout,
  useCoupon: () => useCoupon,
  useDetectedBillingCountry: () => useDetectedBillingCountry,
  useEntitlements: () => useEntitlements,
  usePricing: () => usePricing,
  useQuickBilling: () => useQuickBilling,
  useSubscription: () => useSubscription,
  useUsage: () => useUsage
});
module.exports = __toCommonJS(index_exports);

// src/context.tsx
var import_react = require("react");
var import_quickbilling_client = require("./client.cjs");
var import_jsx_runtime = require("react/jsx-runtime");
var DEFAULT_THEME = {
  primaryColor: "#1E40AF",
  accentColor: "#1E40AF",
  surfaceColor: "#FFFFFF",
  borderColor: "#E2E8F0",
  textColor: "#0F172A",
  mutedColor: "#475569",
  borderRadius: "8px",
  fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
};
var QuickBillingContext = (0, import_react.createContext)(null);
function QuickBillingProvider({
  publishableKey,
  product,
  workspaceSlug,
  environment,
  apiBaseUrl = "http://127.0.0.1:8000/api/v1",
  hostedBillingUrl = "http://localhost:3000",
  customerPortalToken,
  apiVersion,
  timeoutMs,
  theme,
  fetchImpl,
  gatewayMode = "managed_vault",
  ownServerCheckoutUrl,
  ownServerHeaders,
  children
}) {
  if (publishableKey.trim().startsWith("qb_sec_")) {
    throw new Error(
      "QuickBillingProvider received a secret API key. Only publishableKey (qb_pub_...) is allowed in browser code."
    );
  }
  if (gatewayMode === "own_server" && (!ownServerCheckoutUrl || !ownServerCheckoutUrl.trim())) {
    throw new Error(
      'QuickBillingProvider requires ownServerCheckoutUrl (e.g. "/api/quickbilling/checkout") when gatewayMode="own_server".'
    );
  }
  const mergedTheme = (0, import_react.useMemo)(
    () => ({ ...DEFAULT_THEME, ...theme ?? {} }),
    [theme]
  );
  const client = (0, import_react.useMemo)(
    () => new import_quickbilling_client.QuickBillingClient({
      baseUrl: apiBaseUrl,
      publishableKey,
      portalToken: customerPortalToken,
      apiVersion,
      timeoutMs,
      fetchImpl
    }),
    [apiBaseUrl, publishableKey, customerPortalToken, apiVersion, timeoutMs, fetchImpl]
  );
  const normalizedOwnServerUrl = ownServerCheckoutUrl?.trim() || void 0;
  const value = (0, import_react.useMemo)(
    () => ({
      client,
      product,
      workspaceSlug,
      environment,
      hostedBillingUrl: hostedBillingUrl.replace(/\/$/, ""),
      hasCustomerContext: Boolean(customerPortalToken),
      gatewayMode,
      ownServerCheckoutUrl: normalizedOwnServerUrl,
      ownServerHeaders,
      fetchImpl,
      theme: mergedTheme
    }),
    [
      client,
      product,
      workspaceSlug,
      environment,
      hostedBillingUrl,
      customerPortalToken,
      gatewayMode,
      normalizedOwnServerUrl,
      ownServerHeaders,
      fetchImpl,
      mergedTheme
    ]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickBillingContext.Provider, { value, children });
}
function useQuickBilling() {
  const ctx = (0, import_react.useContext)(QuickBillingContext);
  if (!ctx) {
    throw new Error("useQuickBilling must be used inside <QuickBillingProvider>.");
  }
  return ctx;
}

// src/hooks.ts
var import_react2 = require("react");
var import_quickbilling_client2 = require("./client.cjs");
function usePricing(options) {
  const { client, product, workspaceSlug, environment } = useQuickBilling();
  const [data, setData] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(true);
  const [error, setError] = (0, import_react2.useState)(null);
  const requestIdRef = (0, import_react2.useRef)(0);
  const load = (0, import_react2.useCallback)(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await client.getPricing(product, {
        country: options?.country,
        workspaceSlug,
        env: environment
      });
      if (requestId === requestIdRef.current) {
        setData(res);
      }
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err instanceof Error ? err : new Error("Failed to load pricing"));
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [client, product, workspaceSlug, environment, options?.country]);
  (0, import_react2.useEffect)(() => {
    void load();
  }, [load]);
  return { data, loading, error, refetch: load };
}
function useCoupon() {
  const { client, product } = useQuickBilling();
  const [data, setData] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(null);
  const validate = (0, import_react2.useCallback)(
    async (input) => {
      setLoading(true);
      setError(null);
      try {
        const res = await client.validateCoupon({
          product_slug: product,
          plan_code: input.planCode,
          plan_id: input.planId,
          billing_interval: input.billingInterval,
          billing_country: input.billingCountry,
          coupon_code: input.couponCode.trim().toUpperCase(),
          customer_email: input.customerEmail
        });
        setData(res);
        return res;
      } catch (err) {
        const wrapped = err instanceof Error ? err : new Error("Invalid coupon code");
        setData(null);
        setError(wrapped);
        throw wrapped;
      } finally {
        setLoading(false);
      }
    },
    [client, product]
  );
  const reset = (0, import_react2.useCallback)(() => {
    setData(null);
    setError(null);
  }, []);
  return { data, loading, error, validate, reset };
}
function useCheckout() {
  const {
    client,
    product,
    hostedBillingUrl,
    gatewayMode,
    ownServerCheckoutUrl,
    ownServerHeaders,
    fetchImpl
  } = useQuickBilling();
  const [loading, setLoading] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(null);
  const startCheckout = (0, import_react2.useCallback)(
    async (input) => {
      setLoading(true);
      setError(null);
      try {
        const resolvedReturnUrl = input.returnUrl ?? (typeof window !== "undefined" ? window.location.href : void 0);
        if (gatewayMode === "own_server") {
          if (!ownServerCheckoutUrl) {
            throw new Error(
              'ownServerCheckoutUrl must be configured on <QuickBillingProvider> when gatewayMode="own_server".'
            );
          }
          const extraHeaders = typeof ownServerHeaders === "function" ? await ownServerHeaders() : ownServerHeaders ?? {};
          const fetcher = fetchImpl ?? globalThis.fetch.bind(globalThis);
          const response = await fetcher(ownServerCheckoutUrl, {
            method: "POST",
            credentials: "same-origin",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              ...extraHeaders
            },
            body: JSON.stringify({
              product_slug: product,
              plan_code: input.planCode,
              plan_id: input.planId,
              billing_interval: input.billingInterval,
              billing_country: input.billingCountry,
              coupon_code: input.couponCode?.trim() || void 0,
              customer_email: input.customerEmail,
              customer_name: input.customerName,
              external_account_id: input.externalAccountId,
              return_url: resolvedReturnUrl,
              cancel_url: input.cancelUrl,
              gateway_mode: "own_server"
            })
          });
          const rawJson = await response.json().catch(() => null);
          if (!response.ok) {
            const errObj = rawJson?.error ?? {};
            throw new import_quickbilling_client2.QuickBillingError(
              String(errObj.message || rawJson?.message || `Own-server checkout failed (${response.status})`),
              response.status,
              String(errObj.code || "OWN_SERVER_CHECKOUT_ERROR")
            );
          }
          const payload = rawJson?.data ?? rawJson ?? {};
          const sessionObj = payload.session ?? {
            token: String(payload.session_token ?? payload.token ?? ""),
            hosted_checkout_url: payload.hosted_checkout_url ? String(payload.hosted_checkout_url) : void 0,
            currency: String(payload.currency ?? "INR"),
            total_minor: Number(payload.total_minor ?? 0),
            expires_at: String(payload.expires_at ?? new Date(Date.now() + 36e5).toISOString()),
            integration_mode: "merchant_proxy"
          };
          const checkoutUrl2 = typeof payload.checkoutUrl === "string" && payload.checkoutUrl || typeof payload.checkout_url === "string" && payload.checkout_url || typeof payload.hosted_checkout_url === "string" && payload.hosted_checkout_url || sessionObj.hosted_checkout_url || `${hostedBillingUrl}/checkout/${sessionObj.token}`;
          if (input.redirect !== false && typeof window !== "undefined" && checkoutUrl2) {
            window.location.assign(checkoutUrl2);
          }
          return { session: sessionObj, checkoutUrl: checkoutUrl2, gatewayMode: "own_server" };
        }
        const session = await client.createPublicCheckoutSession({
          product_slug: product,
          plan_code: input.planCode,
          plan_id: input.planId,
          billing_interval: input.billingInterval,
          billing_country: input.billingCountry,
          coupon_code: input.couponCode?.trim() || void 0,
          customer_email: input.customerEmail,
          customer_name: input.customerName,
          external_account_id: input.externalAccountId,
          return_url: resolvedReturnUrl,
          cancel_url: input.cancelUrl,
          gateway_mode: "managed_vault"
        });
        const checkoutUrl = session.hosted_checkout_url || `${hostedBillingUrl}/checkout/${session.token}`;
        if (input.redirect !== false && typeof window !== "undefined") {
          window.location.assign(checkoutUrl);
        }
        return { session, checkoutUrl, gatewayMode: "managed_vault" };
      } catch (err) {
        const wrapped = err instanceof Error ? err : new Error("Unable to start checkout");
        setError(wrapped);
        throw wrapped;
      } finally {
        setLoading(false);
      }
    },
    [client, product, hostedBillingUrl, gatewayMode, ownServerCheckoutUrl, ownServerHeaders, fetchImpl]
  );
  const verifySession = (0, import_react2.useCallback)(
    (sessionToken) => client.verifyCheckoutSession(sessionToken),
    [client]
  );
  return { loading, error, gatewayMode, startCheckout, verifySession };
}
function useSubscription() {
  const { client, product, hasCustomerContext } = useQuickBilling();
  const [data, setData] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(hasCustomerContext);
  const [error, setError] = (0, import_react2.useState)(null);
  const load = (0, import_react2.useCallback)(async () => {
    if (!hasCustomerContext) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const subs = await client.getPortalSubscriptions();
      const match = subs.find((s) => s.product?.slug === product && ["active", "trialing", "past_due"].includes(s.status)) ?? subs.find((s) => s.product?.slug === product) ?? null;
      setData(match);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to load subscription"));
    } finally {
      setLoading(false);
    }
  }, [client, product, hasCustomerContext]);
  (0, import_react2.useEffect)(() => {
    void load();
  }, [load]);
  return { data, loading, error, refetch: load };
}
function useEntitlements() {
  const { client, product, hasCustomerContext } = useQuickBilling();
  const [data, setData] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(hasCustomerContext);
  const [error, setError] = (0, import_react2.useState)(null);
  const load = (0, import_react2.useCallback)(async () => {
    if (!hasCustomerContext) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await client.getEntitlements(product);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to load entitlements"));
    } finally {
      setLoading(false);
    }
  }, [client, product, hasCustomerContext]);
  (0, import_react2.useEffect)(() => {
    void load();
  }, [load]);
  const hasFeature = (0, import_react2.useCallback)(
    (featureCode) => {
      if (!data) return false;
      return Boolean(data.features[featureCode]?.enabled);
    },
    [data]
  );
  const getLimit = (0, import_react2.useCallback)(
    (featureCode) => {
      if (!data) return null;
      return data.limits[featureCode] ?? null;
    },
    [data]
  );
  return { data, loading, error, refetch: load, hasFeature, getLimit };
}
function useUsage() {
  const { client, product, hasCustomerContext } = useQuickBilling();
  const [data, setData] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(hasCustomerContext);
  const [error, setError] = (0, import_react2.useState)(null);
  const load = (0, import_react2.useCallback)(async () => {
    if (!hasCustomerContext) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await client.getUsage(product);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to load usage"));
    } finally {
      setLoading(false);
    }
  }, [client, product, hasCustomerContext]);
  (0, import_react2.useEffect)(() => {
    void load();
  }, [load]);
  return { data, loading, error, refetch: load };
}
function useCancellation(subscriptionId) {
  const { client, product, hasCustomerContext } = useQuickBilling();
  const [subscription, setSubscription] = (0, import_react2.useState)(null);
  const [eligibility, setEligibility] = (0, import_react2.useState)(null);
  const [loading, setLoading] = (0, import_react2.useState)(hasCustomerContext);
  const [submitting, setSubmitting] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(null);
  const [lastSubmitted, setLastSubmitted] = (0, import_react2.useState)(null);
  const load = (0, import_react2.useCallback)(async () => {
    if (!hasCustomerContext) {
      setSubscription(null);
      setEligibility(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const subs = await client.getPortalSubscriptions();
      let targetSubId = subscriptionId;
      let matched = null;
      if (targetSubId) {
        matched = subs.find((s) => s.id === targetSubId) ?? null;
      } else {
        matched = subs.find(
          (s) => s.product?.slug === product && ["active", "trialing", "past_due", "paused"].includes(s.status)
        ) ?? subs.find((s) => s.product?.slug === product) ?? null;
        targetSubId = matched?.id;
      }
      setSubscription(matched);
      if (!targetSubId) {
        setEligibility(null);
        return;
      }
      const elig = await client.getCancellationEligibility(targetSubId);
      setEligibility(elig);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to load cancellation eligibility"));
    } finally {
      setLoading(false);
    }
  }, [client, product, hasCustomerContext, subscriptionId]);
  (0, import_react2.useEffect)(() => {
    void load();
  }, [load]);
  const requestCancellation = (0, import_react2.useCallback)(
    async (reason) => {
      const targetSubId = subscriptionId ?? subscription?.id ?? eligibility?.subscription_id;
      if (!targetSubId) {
        throw new Error("No active subscription found to cancel.");
      }
      setSubmitting(true);
      setError(null);
      try {
        const record = await client.requestSubscriptionCancellation(targetSubId, { reason });
        setLastSubmitted(record);
        await load();
        return record;
      } catch (err) {
        const wrapped = err instanceof Error ? err : new Error("Unable to submit cancellation request");
        setError(wrapped);
        throw wrapped;
      } finally {
        setSubmitting(false);
      }
    },
    [client, subscriptionId, subscription?.id, eligibility?.subscription_id, load]
  );
  return {
    subscription,
    eligibility,
    loading,
    submitting,
    error,
    lastSubmitted,
    refetch: load,
    requestCancellation
  };
}

// src/geolocation.ts
var import_react3 = require("react");
var SESSION_CACHE_KEY = "qb_location_country_v1";
var INDIA_MAINLAND_POLYGON = [
  [35.5, 74],
  [35.5, 78.2],
  [32.5, 79],
  [30.2, 80.3],
  [28.5, 81.1],
  [27.2, 84.8],
  [26.5, 88],
  [27.8, 88.9],
  [26.8, 89.8],
  [27.9, 92.2],
  [29.1, 96.2],
  [27, 97.2],
  [24.5, 94.6],
  [22, 92.9],
  [23.7, 91.2],
  [25.2, 89.8],
  [24.2, 88.2],
  [21.5, 89],
  [21.5, 87.3],
  [19.8, 86],
  [17.7, 83.5],
  [16, 81.5],
  [13.1, 80.4],
  [9.1, 79.4],
  [8, 77.4],
  [10, 75.9],
  [14.8, 73.9],
  [18.8, 72.6],
  [21, 72.4],
  [20.6, 69.8],
  [22.8, 68.5],
  [24, 68.8],
  [26.9, 69.5],
  [30, 73.9],
  [31.6, 74.58],
  [32.7, 74.65]
];
function pointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect = yi > lat !== yj > lat && lng < (xj - xi) * (lat - yi) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function isCoordinateInIndiaFallback(latitude, longitude) {
  if (latitude < 6.4 || latitude > 37.6 || longitude < 68 || longitude > 97.6) {
    return false;
  }
  if (latitude >= 6.5 && latitude <= 13.8 && longitude >= 92.1 && longitude <= 94.3) {
    return true;
  }
  if (latitude >= 8 && latitude <= 12.6 && longitude >= 71.5 && longitude <= 74) {
    return true;
  }
  return pointInPolygon(latitude, longitude, INDIA_MAINLAND_POLYGON);
}
async function resolveCountryFromCoordinates(latitude, longitude, fetchImpl = fetch) {
  if (latitude < 6.4 || latitude > 37.6 || longitude < 68 || longitude > 97.6) {
    return "US";
  }
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`;
    const response = await fetchImpl(url, { method: "GET", headers: { Accept: "application/json" } });
    if (response.ok) {
      const payload = await response.json();
      if (typeof payload?.countryCode === "string" && payload.countryCode.length === 2) {
        return payload.countryCode.toUpperCase() === "IN" ? "IN" : "US";
      }
    }
  } catch {
  }
  return isCoordinateInIndiaFallback(latitude, longitude) ? "IN" : "US";
}
function useDetectedBillingCountry(options) {
  const enabled = options?.enabled ?? true;
  const fetchImpl = options?.fetchImpl;
  const [state, setState] = (0, import_react3.useState)({
    countryCode: "US",
    currency: "USD",
    status: "default_usd"
  });
  (0, import_react3.useEffect)(() => {
    if (!enabled || typeof window === "undefined" || typeof navigator === "undefined") {
      return;
    }
    let cancelled = false;
    const applyCountry = (code, status) => {
      if (cancelled) return;
      setState({
        countryCode: code,
        currency: code === "IN" ? "INR" : "USD",
        status
      });
    };
    const runGeolocation = async () => {
      if (!navigator.geolocation) {
        return;
      }
      try {
        if (navigator.permissions?.query) {
          const perm = await navigator.permissions.query({ name: "geolocation" });
          if (perm.state === "denied") {
            window.sessionStorage?.removeItem(SESSION_CACHE_KEY);
            applyCountry("US", "denied");
            return;
          }
          if (perm.state === "granted") {
            const cached = window.sessionStorage?.getItem(SESSION_CACHE_KEY);
            if (cached === "IN") {
              applyCountry("IN", "india_detected");
              return;
            }
            if (cached === "US") {
              applyCountry("US", "outside_india");
              return;
            }
          }
        }
      } catch {
      }
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const detected = await resolveCountryFromCoordinates(
            position.coords.latitude,
            position.coords.longitude,
            fetchImpl ?? globalThis.fetch
          );
          try {
            window.sessionStorage?.setItem(SESSION_CACHE_KEY, detected);
          } catch {
          }
          applyCountry(detected, detected === "IN" ? "india_detected" : "outside_india");
        },
        () => {
          try {
            window.sessionStorage?.removeItem(SESSION_CACHE_KEY);
          } catch {
          }
          applyCountry("US", "denied");
        },
        {
          enableHighAccuracy: false,
          timeout: 8e3,
          maximumAge: 6e5
        }
      );
    };
    void runGeolocation();
    return () => {
      cancelled = true;
    };
  }, [enabled, fetchImpl]);
  return state;
}

// src/components.tsx
var import_react4 = require("react");
var import_quickbilling_client3 = require("./client.cjs");
var import_jsx_runtime2 = require("react/jsx-runtime");
function BillingIntervalSelector({
  intervals,
  value,
  onChange,
  className
}) {
  const { theme } = useQuickBilling();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      role: "radiogroup",
      "aria-label": "Billing interval",
      className,
      style: {
        display: "inline-flex",
        gap: "4px",
        padding: "4px",
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.borderColor}`,
        background: "#f1f5f9",
        fontFamily: theme.fontFamily
      },
      children: intervals.map((iv) => {
        const selected = iv === value;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": selected,
            onClick: () => onChange(iv),
            style: {
              padding: "6px 14px",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              textTransform: "capitalize",
              background: selected ? theme.surfaceColor : "transparent",
              color: selected ? theme.primaryColor : theme.mutedColor,
              boxShadow: selected ? "0 1px 2px rgba(15,23,42,0.08)" : "none"
            },
            children: iv.replace("_", " ")
          },
          iv
        );
      })
    }
  );
}
function CheckoutButton({
  planCode,
  interval,
  billingCountry,
  label = "Subscribe",
  couponCode,
  customerEmail,
  externalAccountId,
  returnUrl,
  cancelUrl,
  onSessionCreated,
  className,
  style
}) {
  const { theme } = useQuickBilling();
  const { startCheckout, loading: busy } = useCheckout();
  const [error, setError] = (0, import_react4.useState)(null);
  async function handleClick() {
    setError(null);
    try {
      const { session, checkoutUrl } = await startCheckout({
        planCode,
        billingInterval: interval,
        billingCountry,
        couponCode,
        customerEmail,
        externalAccountId,
        returnUrl,
        cancelUrl,
        redirect: !onSessionCreated
      });
      if (onSessionCreated) {
        onSessionCreated(checkoutUrl, session.token);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start checkout");
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        disabled: busy,
        onClick: () => void handleClick(),
        className,
        style: {
          width: "100%",
          padding: "10px 16px",
          borderRadius: theme.borderRadius,
          border: `1px solid ${theme.primaryColor}`,
          background: theme.primaryColor,
          color: "#ffffff",
          fontSize: "14px",
          fontWeight: 600,
          cursor: busy ? "not-allowed" : "pointer",
          opacity: busy ? 0.65 : 1,
          fontFamily: theme.fontFamily,
          ...style
        },
        children: busy ? "Preparing checkout..." : label
      }
    ),
    error && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", style: { marginTop: "6px", fontSize: "12px", color: "#dc2626" }, children: error })
  ] });
}
function PricingCard({
  plan,
  interval,
  billingCountry,
  onSelectPlan,
  className
}) {
  const { theme } = useQuickBilling();
  const activePrice = plan.prices[interval];
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "article",
    {
      className,
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "24px",
        borderRadius: theme.borderRadius,
        border: plan.is_recommended ? `2px solid ${theme.accentColor}` : `1px solid ${theme.borderColor}`,
        background: theme.surfaceColor,
        fontFamily: theme.fontFamily
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { style: { margin: 0, fontSize: "18px", fontWeight: 600, color: theme.textColor }, children: plan.name }),
            plan.is_recommended && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "span",
              {
                style: {
                  fontSize: "11px",
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: "#eff6ff",
                  color: theme.accentColor
                },
                children: "Recommended"
              }
            )
          ] }),
          plan.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { marginTop: "8px", fontSize: "13px", color: theme.mutedColor, lineHeight: 1.5 }, children: plan.description }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: "20px", marginBottom: "16px" }, children: [
            plan.is_custom_enterprise ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: "28px", fontWeight: 700, color: theme.textColor }, children: "Custom" }) : activePrice ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: "28px", fontWeight: 700, color: theme.textColor, fontVariantNumeric: "tabular-nums" }, children: (0, import_quickbilling_client3.formatMinorCurrency)(activePrice.unit_amount_minor, activePrice.currency) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontSize: "13px", color: theme.mutedColor }, children: [
                "/",
                interval === "yearly" ? "year" : interval === "monthly" ? "month" : interval
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: "14px", color: theme.mutedColor }, children: "Unavailable for interval" }),
            plan.trial_days > 0 && !plan.is_custom_enterprise && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { style: { marginTop: "4px", fontSize: "12px", color: "#047857", fontWeight: 500 }, children: [
              "Includes ",
              plan.trial_days,
              "-day free trial"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { style: { listStyle: "none", padding: 0, margin: "0 0 20px 0", display: "grid", gap: "8px" }, children: (plan.comparison_highlights.length > 0 ? plan.comparison_highlights : plan.features.filter((f) => f.is_enabled).map((f) => f.display_label || f.name)).map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { style: { fontSize: "13px", color: theme.textColor, display: "flex", gap: "8px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "aria-hidden": "true", style: { color: "#059669", fontWeight: 700 }, children: "\u2713" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: item })
          ] }, item)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: plan.is_custom_enterprise ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "a",
          {
            href: plan.contact_sales_url || "#contact-sales",
            style: {
              display: "block",
              textAlign: "center",
              padding: "10px 16px",
              borderRadius: theme.borderRadius,
              border: `1px solid ${theme.borderColor}`,
              color: theme.textColor,
              fontSize: "14px",
              fontWeight: 600,
              textDecoration: "none"
            },
            children: "Contact Sales"
          }
        ) : onSelectPlan ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            onClick: () => onSelectPlan(plan, interval),
            style: {
              width: "100%",
              padding: "10px 16px",
              borderRadius: theme.borderRadius,
              border: `1px solid ${theme.primaryColor}`,
              background: theme.primaryColor,
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer"
            },
            children: [
              "Choose ",
              plan.name
            ]
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          CheckoutButton,
          {
            planCode: plan.code,
            interval,
            billingCountry,
            label: `Subscribe to ${plan.name}`
          }
        ) })
      ]
    }
  );
}
function PricingTable({
  currency = "auto",
  country,
  intervals = ["monthly", "yearly"],
  onSelectPlan,
  className
}) {
  const forcedCountry = country ?? (currency === "INR" ? "IN" : currency === "USD" ? "US" : void 0);
  const detected = useDetectedBillingCountry({ enabled: !forcedCountry });
  const effectiveCountry = forcedCountry ?? detected.countryCode;
  const [interval, setInterval] = (0, import_react4.useState)(intervals[0] ?? "monthly");
  const { data, loading, error, refetch } = usePricing({ country: effectiveCountry });
  const { theme } = useQuickBilling();
  if (loading && !data) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { role: "status", "aria-label": "Loading pricing", style: { padding: "24px", color: theme.mutedColor, fontFamily: theme.fontFamily }, children: "Loading pricing plans..." });
  }
  if (error || !data) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { role: "alert", style: { padding: "16px", border: "1px solid #fecaca", borderRadius: theme.borderRadius, background: "#fef2f2", color: "#991b1b", fontFamily: theme.fontFamily }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { margin: 0, fontSize: "14px" }, children: error?.message ?? "Pricing catalogue unavailable." }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => void refetch(), style: { marginTop: "8px", fontSize: "12px", textDecoration: "underline", background: "none", border: "none", cursor: "pointer", color: "#991b1b" }, children: "Try again" })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className, style: { fontFamily: theme.fontFamily }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "24px" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BillingIntervalSelector, { intervals, value: interval, onChange: setInterval }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: "13px", color: theme.mutedColor }, children: data.billing_resolution.currency === "INR" ? "Prices in INR (\u20B9)" : "Prices in USD ($)" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px"
        },
        children: data.plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          PricingCard,
          {
            plan,
            interval,
            billingCountry: effectiveCountry,
            onSelectPlan
          },
          plan.id
        ))
      }
    )
  ] });
}
function SubscriptionStatus({ className }) {
  const { data, loading } = useSubscription();
  const { theme } = useQuickBilling();
  if (loading) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: "12px", color: theme.mutedColor }, children: "Checking subscription..." });
  const status = data?.status ?? "none";
  const colors = {
    active: { bg: "#F0FDF4", fg: "#15803D", border: "#BBF7D0", dot: "#16A34A" },
    trialing: { bg: "#EFF6FF", fg: "#1E40AF", border: "#BFDBFE", dot: "#2563EB" },
    past_due: { bg: "#FFFBEB", fg: "#B45309", border: "#FDE68A", dot: "#D97706" },
    expired: { bg: "#FEF2F2", fg: "#B91C1C", border: "#FECACA", dot: "#DC2626" },
    cancelled: { bg: "#FEF2F2", fg: "#B91C1C", border: "#FECACA", dot: "#DC2626" }
  };
  const palette = colors[status] ?? { bg: "#F1F5F9", fg: "#334155", border: "#E2E8F0", dot: "#64748B" };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "span",
    {
      className,
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "2px 8px",
        borderRadius: "6px",
        border: `1px solid ${palette.border}`,
        fontSize: "12px",
        fontWeight: 500,
        background: palette.bg,
        color: palette.fg,
        textTransform: "capitalize",
        fontFamily: theme.fontFamily
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "span",
          {
            "aria-hidden": "true",
            style: {
              width: "6px",
              height: "6px",
              borderRadius: "999px",
              background: palette.dot
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: status.replace("_", " ") })
      ]
    }
  );
}
function SubscriptionDetails({ className }) {
  const { data, loading, error } = useSubscription();
  const { theme } = useQuickBilling();
  if (loading) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: "13px", color: theme.mutedColor }, children: "Loading subscription details..." });
  if (error) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { role: "alert", style: { fontSize: "13px", color: "#dc2626" }, children: error.message });
  if (!data) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: "13px", color: theme.mutedColor }, children: "No active subscription found." });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className,
      style: {
        padding: "16px",
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.borderColor}`,
        background: theme.surfaceColor,
        fontFamily: theme.fontFamily
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: "15px", color: theme.textColor }, children: data.plan?.name ?? "Subscription" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SubscriptionStatus, {})
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { style: { marginTop: "8px", fontSize: "13px", color: theme.mutedColor }, children: [
          (0, import_quickbilling_client3.formatMinorCurrency)(data.amount_minor, data.currency),
          " / ",
          data.billing_interval,
          data.current_period_end ? ` \xB7 Renews/ends ${data.current_period_end.slice(0, 10)}` : ""
        ] })
      ]
    }
  );
}
function UsageIndicator({ feature, label, className }) {
  const { data, loading } = useUsage();
  const { theme } = useQuickBilling();
  if (loading) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: "12px", color: theme.mutedColor }, children: "Loading usage..." });
  const used = data?.current_usage[feature] ?? 0;
  const limit = data?.limits[feature];
  const isUnlimited = limit === "unlimited" || limit === null || limit === void 0;
  const pct = !isUnlimited && typeof limit === "number" && limit > 0 ? Math.min(100, Math.round(used / limit * 100)) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className, style: { fontFamily: theme.fontFamily }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontWeight: 600, color: theme.textColor }, children: label ?? feature }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: theme.mutedColor, fontVariantNumeric: "tabular-nums" }, children: [
        used,
        " / ",
        isUnlimited ? "Unlimited" : limit
      ] })
    ] }),
    !isUnlimited && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        role: "progressbar",
        "aria-valuenow": used,
        "aria-valuemax": typeof limit === "number" ? limit : 100,
        style: { height: "6px", borderRadius: "999px", background: "#e2e8f0", overflow: "hidden" },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "div",
          {
            style: {
              height: "100%",
              width: `${pct}%`,
              background: pct >= 90 ? "#dc2626" : theme.accentColor
            }
          }
        )
      }
    )
  ] });
}
function FeatureGate({ feature, fallback = null, loadingFallback = null, children }) {
  const { hasFeature, loading } = useEntitlements();
  if (loading) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: loadingFallback });
  if (!hasFeature(feature)) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: fallback });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children });
}
function UpgradePrompt({
  feature,
  ctaLabel = "View Upgrade Options",
  upgradeUrl,
  children,
  className
}) {
  const { hasFeature, loading } = useEntitlements();
  const { product, hostedBillingUrl, theme } = useQuickBilling();
  if (loading || hasFeature(feature)) return null;
  const targetUrl = upgradeUrl ?? `${hostedBillingUrl}/pricing/${product}`;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className,
      style: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "14px 16px",
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.borderColor}`,
        background: "#f8fafc",
        fontFamily: theme.fontFamily
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: "13px", color: theme.textColor }, children: children ?? `Upgrade your plan to unlock ${feature.replace(/_/g, " ")}.` }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "a",
          {
            href: targetUrl,
            style: {
              padding: "7px 14px",
              borderRadius: "6px",
              background: theme.primaryColor,
              color: "#ffffff",
              fontSize: "12px",
              fontWeight: 600,
              textDecoration: "none"
            },
            children: ctaLabel
          }
        )
      ]
    }
  );
}
function BillingPortalButton({
  portalUrl,
  label = "Manage Billing",
  onRequestPortalUrl,
  className
}) {
  const { hostedBillingUrl, product, theme } = useQuickBilling();
  const [busy, setBusy] = (0, import_react4.useState)(false);
  async function handleClick() {
    if (onRequestPortalUrl) {
      setBusy(true);
      try {
        const url = await onRequestPortalUrl();
        if (typeof window !== "undefined") window.location.assign(url);
      } finally {
        setBusy(false);
      }
      return;
    }
    const fallback = portalUrl ?? `${hostedBillingUrl}/portal?product=${encodeURIComponent(product)}`;
    if (typeof window !== "undefined") {
      window.location.assign(fallback);
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      disabled: busy,
      onClick: () => void handleClick(),
      className,
      style: {
        padding: "8px 16px",
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.borderColor}`,
        background: theme.surfaceColor,
        color: theme.textColor,
        fontSize: "13px",
        fontWeight: 600,
        cursor: busy ? "not-allowed" : "pointer",
        fontFamily: theme.fontFamily
      },
      children: busy ? "Opening portal..." : label
    }
  );
}
function CancelSubscriptionButton({
  subscriptionId,
  label = "Cancel Subscription",
  confirmLabel = "Submit Cancellation Request",
  onRequested,
  className
}) {
  const { theme, hasCustomerContext } = useQuickBilling();
  const {
    eligibility,
    loading,
    submitting,
    error,
    requestCancellation
  } = useCancellation(subscriptionId);
  const [expanded, setExpanded] = (0, import_react4.useState)(false);
  const [reason, setReason] = (0, import_react4.useState)("");
  const [submitError, setSubmitError] = (0, import_react4.useState)(null);
  if (!hasCustomerContext) {
    return null;
  }
  if (loading && !eligibility) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: "12px", color: theme.mutedColor, fontFamily: theme.fontFamily }, children: "Checking cancellation eligibility..." });
  }
  if (!eligibility) {
    return null;
  }
  const pendingRequest = eligibility.pending_request;
  const latestApproved = eligibility.latest_request?.status === "approved" ? eligibility.latest_request : null;
  if (pendingRequest) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "div",
      {
        role: "status",
        className,
        style: {
          padding: "14px 16px",
          borderRadius: theme.borderRadius,
          border: "1px solid #FDE68A",
          background: "#FFFBEB",
          color: "#92400E",
          fontSize: "13px",
          fontFamily: theme.fontFamily
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "Cancellation Request Pending Review" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { style: { margin: "4px 0 0", fontSize: "12px" }, children: [
            "Your cancellation request has been sent to billing support.",
            pendingRequest.refund_eligible && pendingRequest.refundable_amount_minor > 0 ? ` Eligible for ${(0, import_quickbilling_client3.formatMinorCurrency)(
              pendingRequest.refundable_amount_minor,
              pendingRequest.currency
            )} refund under the ${pendingRequest.policy_window_days}-day cancellation policy.` : ""
          ] })
        ]
      }
    );
  }
  if (latestApproved && ["cancelled", "expired"].includes(eligibility.subscription_status)) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "div",
      {
        role: "status",
        className,
        style: {
          padding: "14px 16px",
          borderRadius: theme.borderRadius,
          border: "1px solid #E2E8F0",
          background: "#F8FAFC",
          color: theme.textColor,
          fontSize: "13px",
          fontFamily: theme.fontFamily
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "Subscription Cancelled" }),
          latestApproved.credit_note && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { style: { margin: "4px 0 0", fontSize: "12px", color: theme.mutedColor }, children: [
            "Refund Receipt: ",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: latestApproved.credit_note.credit_note_number }),
            " (",
            (0, import_quickbilling_client3.formatMinorCurrency)(
              latestApproved.credit_note.amount_minor,
              latestApproved.credit_note.currency
            ),
            ")"
          ] })
        ]
      }
    );
  }
  if (!eligibility.can_request_cancellation) {
    return null;
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    try {
      const record = await requestCancellation(reason);
      setExpanded(false);
      setReason("");
      onRequested?.(record);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Unable to submit cancellation request.");
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className,
      style: {
        padding: "16px",
        borderRadius: theme.borderRadius,
        border: `1px solid ${theme.borderColor}`,
        background: theme.surfaceColor,
        fontFamily: theme.fontFamily
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: "14px", fontWeight: 600, color: theme.textColor }, children: [
              "Subscription Cancellation (",
              eligibility.policy_window_days,
              "-Day Policy)"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { margin: "4px 0 0", fontSize: "12px", color: theme.mutedColor }, children: eligibility.is_within_window ? eligibility.refund_eligible ? `Within your ${eligibility.policy_window_days}-day cancellation window (${eligibility.days_remaining} day${eligibility.days_remaining === 1 ? "" : "s"} left). Eligible for a ${(0, import_quickbilling_client3.formatMinorCurrency)(
              eligibility.refundable_amount_minor,
              eligibility.currency
            )} refund once approved.` : `Within your ${eligibility.policy_window_days}-day trial window (${eligibility.days_remaining} day${eligibility.days_remaining === 1 ? "" : "s"} left).` : `Your ${eligibility.policy_window_days}-day refund window has ended. You may still request cancellation for billing review.` })
          ] }),
          !expanded && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              onClick: () => setExpanded(true),
              style: {
                padding: "8px 14px",
                borderRadius: theme.borderRadius,
                border: "1px solid #FECACA",
                background: "#FEF2F2",
                color: "#B91C1C",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: theme.fontFamily
              },
              children: label
            }
          )
        ] }),
        expanded && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { onSubmit: (e) => void handleSubmit(e), style: { marginTop: "14px" }, children: [
          (submitError || error) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              role: "alert",
              style: {
                marginBottom: "10px",
                padding: "8px 10px",
                borderRadius: "6px",
                background: "#FEF2F2",
                border: "1px solid #FECACA",
                color: "#991B1B",
                fontSize: "12px"
              },
              children: submitError ?? error?.message
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "block", fontSize: "12px", fontWeight: 500, color: theme.textColor }, children: [
            "Reason for cancellation (optional)",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                rows: 2,
                value: reason,
                onChange: (e) => setReason(e.target.value),
                placeholder: "Tell us why you are cancelling...",
                style: {
                  display: "block",
                  width: "100%",
                  marginTop: "6px",
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: `1px solid ${theme.borderColor}`,
                  fontSize: "13px",
                  fontFamily: theme.fontFamily
                }
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "12px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                disabled: submitting,
                onClick: () => {
                  setExpanded(false);
                  setSubmitError(null);
                },
                style: {
                  padding: "7px 14px",
                  borderRadius: theme.borderRadius,
                  border: `1px solid ${theme.borderColor}`,
                  background: theme.surfaceColor,
                  color: theme.textColor,
                  fontSize: "12px",
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: theme.fontFamily
                },
                children: "Keep Subscription"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "submit",
                disabled: submitting,
                style: {
                  padding: "7px 14px",
                  borderRadius: theme.borderRadius,
                  border: "none",
                  background: "#DC2626",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: submitting ? "not-allowed" : "pointer",
                  fontFamily: theme.fontFamily
                },
                children: submitting ? "Submitting..." : confirmLabel
              }
            )
          ] })
        ] })
      ]
    }
  );
}

// src/index.ts
var import_quickbilling_client4 = require("./client.cjs");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BillingIntervalSelector,
  BillingPortalButton,
  CancelSubscriptionButton,
  CheckoutButton,
  FeatureGate,
  PricingCard,
  PricingTable,
  QuickBillingError,
  QuickBillingProvider,
  QuickBillingTimeoutError,
  SubscriptionDetails,
  SubscriptionStatus,
  UpgradePrompt,
  UsageIndicator,
  formatMinorCurrency,
  isCoordinateInIndiaFallback,
  resolveCountryFromCoordinates,
  useCancellation,
  useCheckout,
  useCoupon,
  useDetectedBillingCountry,
  useEntitlements,
  usePricing,
  useQuickBilling,
  useSubscription,
  useUsage
});
