import { PricingCatalogue, BillingInterval, GatewayMode, GatewayIntegrationMode, CheckoutSessionCreated, CheckoutVerificationResult, CouponValidationResult, SubscriptionSummary, EntitlementsResponse, UsageResponse, CancellationEligibility, CancellationRequestRecord } from './client';
export * from './client';
export { DEFAULT_API_VERSION, DEFAULT_TIMEOUT_MS, QuickBillingError, QuickBillingTimeoutError, formatMinorCurrency } from './client';

interface QuickBillingBrowserConfig {
    baseUrl: string;
    publishableKey?: string;
    portalToken?: string;
    apiVersion?: string;
    timeoutMs?: number;
    cacheTtlMs?: number;
    fetchImpl?: typeof fetch;
}
interface QuickBillingBrowserClient {
    getApiVersion: () => string;
    setPortalToken: (token: string | undefined) => void;
    clearCache: () => void;
    pricing: {
        getCatalogue: (productSlug: string, options?: {
            country?: string;
            workspaceSlug?: string;
            env?: 'development' | 'production';
            bypassCache?: boolean;
        }) => Promise<PricingCatalogue>;
        resolveCountry: (options?: {
            product?: string;
            country?: string;
        }) => Promise<{
            country_code: string;
            currency: string;
            source: string;
            is_verified: boolean;
        }>;
    };
    checkout: {
        createPublicSession: (input: {
            product_slug: string;
            plan_code?: string;
            plan_id?: string;
            billing_interval: BillingInterval;
            billing_country: string;
            coupon_code?: string;
            customer_email?: string;
            customer_name?: string;
            customer_phone?: string;
            external_account_id?: string;
            return_url?: string;
            cancel_url?: string;
            gateway_mode?: GatewayMode | GatewayIntegrationMode;
            metadata?: Record<string, unknown>;
        }) => Promise<CheckoutSessionCreated>;
        getSession: (sessionToken: string) => Promise<CheckoutSessionCreated>;
        applyCoupon: (sessionToken: string, couponCode: string, options?: {
            customerEmail?: string;
        }) => Promise<CheckoutSessionCreated>;
        removeCoupon: (sessionToken: string) => Promise<CheckoutSessionCreated>;
        updateCountry: (sessionToken: string, billingCountry: string) => Promise<CheckoutSessionCreated>;
        verify: (sessionToken: string) => Promise<CheckoutVerificationResult>;
        cancel: (sessionToken: string) => Promise<CheckoutSessionCreated>;
    };
    coupons: {
        validate: (input: {
            product_slug: string;
            plan_code?: string;
            plan_id?: string;
            billing_interval: BillingInterval;
            billing_country: string;
            coupon_code: string;
            customer_email?: string;
        }) => Promise<CouponValidationResult>;
    };
    portal: {
        getSubscriptions: () => Promise<SubscriptionSummary[]>;
        getEntitlements: (productSlug: string, options?: {
            fresh?: boolean;
        }) => Promise<EntitlementsResponse>;
        getUsage: (productSlug: string) => Promise<UsageResponse>;
        getCancellationEligibility: (subscriptionId: string) => Promise<CancellationEligibility>;
        requestCancellation: (subscriptionId: string, input?: {
            reason?: string;
        }) => Promise<CancellationRequestRecord>;
        getCancellationRequests: () => Promise<CancellationRequestRecord[]>;
        getRefundReceiptPdfUrl: (invoiceId: string, creditNoteId: string) => string;
    };
    subscriptions: {
        list: () => Promise<SubscriptionSummary[]>;
        getCancellationEligibility: (subscriptionId: string) => Promise<CancellationEligibility>;
        requestCancellation: (subscriptionId: string, input?: {
            reason?: string;
        }) => Promise<CancellationRequestRecord>;
        listCancellationRequests: () => Promise<CancellationRequestRecord[]>;
    };
}
/**
 * Browser-safe QuickBilling client. Physically excludes secret `apiKey` from configuration and
 * exposes only publishable-key and customer-portal-scoped operations.
 */
declare function createQuickBillingBrowser(config: QuickBillingBrowserConfig): QuickBillingBrowserClient;

export { type QuickBillingBrowserClient, type QuickBillingBrowserConfig, createQuickBillingBrowser };
