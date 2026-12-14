import React, { ReactNode, CSSProperties } from 'react';
import { QuickBillingClient, GatewayMode, SubscriptionSummary, CancellationEligibility, CancellationRequestRecord, BillingInterval, CheckoutSessionCreated, CheckoutVerificationResult, CouponValidationResult, EntitlementsResponse, PricingCatalogue, UsageResponse, PlanItem } from './client';
export * from './client';
export { QuickBillingError, QuickBillingTimeoutError, formatMinorCurrency } from './client';

interface QuickBillingTheme {
    primaryColor?: string;
    accentColor?: string;
    surfaceColor?: string;
    borderColor?: string;
    textColor?: string;
    mutedColor?: string;
    borderRadius?: string;
    fontFamily?: string;
}
interface QuickBillingProviderProps {
    /** Public read-only publishable key (qb_pub_...). Never pass secret keys in browser code. */
    publishableKey: string;
    /** Product slug registered in QuickBilling (e.g., "my-saas-app"). */
    product: string;
    /** Optional workspace slug for multi-tenant public pricing URLs. */
    workspaceSlug?: string;
    /** Optional workspace environment ('production' | 'development'). */
    environment?: 'development' | 'production';
    /** QuickBilling API base URL (e.g., "https://api.quickbilling.yourdomain.com/api/v1"). */
    apiBaseUrl?: string;
    /** Hosted checkout/portal frontend URL (e.g., "https://billing.yourdomain.com"). */
    hostedBillingUrl?: string;
    /** Short-lived authenticated customer portal token issued by your backend for protected hooks. */
    customerPortalToken?: string;
    /** Optional QuickBilling API version header (defaults to '2026-05'). */
    apiVersion?: string;
    /** Optional request timeout in milliseconds (defaults to 15000). */
    timeoutMs?: number;
    /** Optional custom theme tokens. */
    theme?: QuickBillingTheme;
    /** Optional custom fetch implementation (for SSR or tests). */
    fetchImpl?: typeof fetch;
    /**
     * Selects BYOG checkout mode:
     * - `'managed_vault'` (default): Checkout uses QuickBilling's encrypted BYOG gateway vault.
     * - `'own_server'`: Routes checkout through your own backend server (`ownServerCheckoutUrl`),
     *   keeping payment gateway credentials strictly in your server `.env` (zero DB storage in QuickBilling).
     */
    gatewayMode?: GatewayMode;
    /**
     * Your own server checkout endpoint (e.g. `"/api/quickbilling/checkout"`) invoked when
     * `gatewayMode="own_server"`. Required when `gatewayMode` is `"own_server"`.
     */
    ownServerCheckoutUrl?: string;
    /** Optional custom headers (or async header builder) sent to `ownServerCheckoutUrl`. */
    ownServerHeaders?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
    children: ReactNode;
}
interface QuickBillingContextValue {
    client: QuickBillingClient;
    product: string;
    workspaceSlug?: string;
    environment?: 'development' | 'production';
    hostedBillingUrl: string;
    hasCustomerContext: boolean;
    gatewayMode: GatewayMode;
    ownServerCheckoutUrl?: string;
    ownServerHeaders?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
    fetchImpl?: typeof fetch;
    theme: Required<QuickBillingTheme>;
}
declare function QuickBillingProvider({ publishableKey, product, workspaceSlug, environment, apiBaseUrl, hostedBillingUrl, customerPortalToken, apiVersion, timeoutMs, theme, fetchImpl, gatewayMode, ownServerCheckoutUrl, ownServerHeaders, children, }: QuickBillingProviderProps): React.JSX.Element;
declare function useQuickBilling(): QuickBillingContextValue;

interface AsyncState<T> {
    data: T | null;
    loading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}
declare function usePricing(options?: {
    country?: string;
}): AsyncState<PricingCatalogue>;
declare function useCoupon(): {
    data: CouponValidationResult | null;
    loading: boolean;
    error: Error | null;
    validate: (input: {
        planCode?: string;
        planId?: string;
        billingInterval: BillingInterval;
        billingCountry: string;
        couponCode: string;
        customerEmail?: string;
    }) => Promise<CouponValidationResult>;
    reset: () => void;
};
declare function useCheckout(): {
    loading: boolean;
    error: Error | null;
    gatewayMode: GatewayMode;
    startCheckout: (input: {
        planCode?: string;
        planId?: string;
        billingInterval: BillingInterval;
        billingCountry: string;
        couponCode?: string;
        customerEmail?: string;
        customerName?: string;
        externalAccountId?: string;
        returnUrl?: string;
        cancelUrl?: string;
        redirect?: boolean;
    }) => Promise<{
        session: CheckoutSessionCreated;
        checkoutUrl: string;
        gatewayMode: GatewayMode;
    }>;
    verifySession: (sessionToken: string) => Promise<CheckoutVerificationResult>;
};
declare function useSubscription(): AsyncState<SubscriptionSummary | null>;
declare function useEntitlements(): AsyncState<EntitlementsResponse> & {
    hasFeature: (featureCode: string) => boolean;
    getLimit: (featureCode: string) => number | 'unlimited' | null;
};
declare function useUsage(): AsyncState<UsageResponse>;
/**
 * 14-day trial/cancellation & refund window hook for a user's Settings page.
 * Evaluates server-side eligibility and submits cancellation requests to QuickBilling Admin.
 */
declare function useCancellation(subscriptionId?: string): {
    subscription: SubscriptionSummary | null;
    eligibility: CancellationEligibility | null;
    loading: boolean;
    submitting: boolean;
    error: Error | null;
    lastSubmitted: CancellationRequestRecord | null;
    refetch: () => Promise<void>;
    requestCancellation: (reason?: string) => Promise<CancellationRequestRecord>;
};

type LocationCurrencyStatus = 'default_usd' | 'india_detected' | 'outside_india' | 'denied';
interface DetectedBillingLocation {
    countryCode: 'US' | 'IN';
    currency: 'USD' | 'INR';
    status: LocationCurrencyStatus;
}
/**
 * Returns true if the coordinates fall within India's mainland or island territories
 * (Andaman & Nicobar, Lakshadweep).
 */
declare function isCoordinateInIndiaFallback(latitude: number, longitude: number): boolean;
/**
 * Resolves whether granted coordinates belong to India.
 * Rejects outside-India coordinates immediately without any network call.
 */
declare function resolveCountryFromCoordinates(latitude: number, longitude: number, fetchImpl?: typeof fetch): Promise<'IN' | 'US'>;
/**
 * Defaults strictly to US Dollar (`US` / `USD`).
 * Requests browser location permission once; switches to Indian Rupees (`IN` / `INR`)
 * ONLY when the user grants permission AND their coordinates resolve to India.
 */
declare function useDetectedBillingCountry(options?: {
    enabled?: boolean;
    fetchImpl?: typeof fetch;
}): DetectedBillingLocation;

interface BillingIntervalSelectorProps {
    intervals: BillingInterval[];
    value: BillingInterval;
    onChange: (interval: BillingInterval) => void;
    className?: string;
}
declare function BillingIntervalSelector({ intervals, value, onChange, className, }: BillingIntervalSelectorProps): React.JSX.Element;
interface CheckoutButtonProps {
    planCode: string;
    interval: BillingInterval;
    billingCountry: string;
    label?: string;
    couponCode?: string;
    customerEmail?: string;
    externalAccountId?: string;
    returnUrl?: string;
    cancelUrl?: string;
    onSessionCreated?: (checkoutUrl: string, token: string) => void;
    className?: string;
    style?: CSSProperties;
}
declare function CheckoutButton({ planCode, interval, billingCountry, label, couponCode, customerEmail, externalAccountId, returnUrl, cancelUrl, onSessionCreated, className, style, }: CheckoutButtonProps): React.JSX.Element;
interface PricingCardProps {
    plan: PlanItem;
    interval: BillingInterval;
    billingCountry: string;
    onSelectPlan?: (plan: PlanItem, interval: BillingInterval) => void;
    className?: string;
}
declare function PricingCard({ plan, interval, billingCountry, onSelectPlan, className, }: PricingCardProps): React.JSX.Element;
interface PricingTableProps {
    currency?: 'auto' | 'INR' | 'USD';
    country?: string;
    intervals?: BillingInterval[];
    onSelectPlan?: (plan: PlanItem, interval: BillingInterval) => void;
    className?: string;
}
declare function PricingTable({ currency, country, intervals, onSelectPlan, className, }: PricingTableProps): React.JSX.Element;
declare function SubscriptionStatus({ className }: {
    className?: string;
}): React.JSX.Element;
declare function SubscriptionDetails({ className }: {
    className?: string;
}): React.JSX.Element;
interface UsageIndicatorProps {
    feature: string;
    label?: string;
    className?: string;
}
declare function UsageIndicator({ feature, label, className }: UsageIndicatorProps): React.JSX.Element;
interface FeatureGateProps {
    feature: string;
    fallback?: ReactNode;
    loadingFallback?: ReactNode;
    children: ReactNode;
}
/**
 * UI presentation gate consuming QuickBilling entitlements.
 * Always enforce entitlements server-side in your product backend as well.
 */
declare function FeatureGate({ feature, fallback, loadingFallback, children }: FeatureGateProps): React.JSX.Element;
interface UpgradePromptProps {
    feature: string;
    ctaLabel?: string;
    upgradeUrl?: string;
    children?: ReactNode;
    className?: string;
}
declare function UpgradePrompt({ feature, ctaLabel, upgradeUrl, children, className, }: UpgradePromptProps): React.JSX.Element | null;
interface BillingPortalButtonProps {
    portalUrl?: string;
    label?: string;
    onRequestPortalUrl?: () => Promise<string>;
    className?: string;
}
declare function BillingPortalButton({ portalUrl, label, onRequestPortalUrl, className, }: BillingPortalButtonProps): React.JSX.Element;
interface CancelSubscriptionButtonProps {
    /** Optional explicit subscription UUID. When omitted, resolves the customer's active subscription for this product. */
    subscriptionId?: string;
    label?: string;
    confirmLabel?: string;
    onRequested?: (request: CancellationRequestRecord) => void;
    className?: string;
}
declare function CancelSubscriptionButton({ subscriptionId, label, confirmLabel, onRequested, className, }: CancelSubscriptionButtonProps): React.JSX.Element | null;

export { BillingIntervalSelector, type BillingIntervalSelectorProps, BillingPortalButton, type BillingPortalButtonProps, CancelSubscriptionButton, type CancelSubscriptionButtonProps, CheckoutButton, type CheckoutButtonProps, type DetectedBillingLocation, FeatureGate, type FeatureGateProps, type LocationCurrencyStatus, PricingCard, type PricingCardProps, PricingTable, type PricingTableProps, type QuickBillingContextValue, QuickBillingProvider, type QuickBillingProviderProps, type QuickBillingTheme, SubscriptionDetails, SubscriptionStatus, UpgradePrompt, type UpgradePromptProps, UsageIndicator, type UsageIndicatorProps, isCoordinateInIndiaFallback, resolveCountryFromCoordinates, useCancellation, useCheckout, useCoupon, useDetectedBillingCountry, useEntitlements, usePricing, useQuickBilling, useSubscription, useUsage };
