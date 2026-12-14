import { QuickBillingClient, PricingCatalogue, BillingInterval, GatewayMode, GatewayIntegrationMode, CheckoutSessionCreated, IntegrationCheckoutSessionCreated, CreateDirectCheckoutInput, DirectCheckoutResponse, IntegrationCheckoutSessionDetail, CheckoutVerificationResult, CouponValidationResult, PaymentStatusDetail, PortalSessionCreated, SubscriptionSummary, CancellationEligibility, CancellationRequestRecord, EntitlementsResponse, UsageResponse, QuickBillingClientConfig } from './client';
export * from './client';
export { DEFAULT_API_VERSION, DEFAULT_TIMEOUT_MS, QuickBillingClient, QuickBillingClientConfig, QuickBillingError, QuickBillingTimeoutError, formatMinorCurrency, normalizeApiBaseUrl } from './client';

interface VerifyWebhookParams {
    rawBody: string;
    timestamp: string;
    signature: string;
    secret: string;
    toleranceSeconds?: number;
}
/**
 * Runtime-agnostic Web Crypto HMAC-SHA256 webhook signature verifier for QuickBilling outbound webhooks.
 * Works in Node 20+, Next.js Edge Runtime, Cloudflare Workers, and Deno.
 */
declare function verifyQuickBillingWebhookSignature(params: VerifyWebhookParams): Promise<boolean>;
declare class QuickBillingSDK {
    readonly client: QuickBillingClient;
    readonly pricing: {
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
    readonly checkout: {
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
        createSession: (input: {
            external_account_id: string;
            product_slug?: string;
            plan_code?: string;
            plan_id?: string;
            billing_interval: BillingInterval;
            billing_country: string;
            coupon_code?: string;
            customer_email?: string;
            customer_name?: string;
            customer_legal_name?: string;
            customer_phone?: string;
            return_url?: string;
            cancel_url?: string;
            gateway_mode?: GatewayMode | GatewayIntegrationMode;
            metadata?: Record<string, unknown>;
        }) => Promise<IntegrationCheckoutSessionCreated>;
        /**
         * Collect a one-time payment without creating a catalog product or pricing plan (server-only).
         */
        create: (input: CreateDirectCheckoutInput) => Promise<DirectCheckoutResponse>;
        /**
         * Alias of `checkout.create()` for creating an ad hoc Direct Checkout session (server-only).
         */
        createDirect: (input: CreateDirectCheckoutInput) => Promise<DirectCheckoutResponse>;
        /**
         * Retrieve a Direct Checkout session alongside settled payment & invoice status (server-only).
         */
        getDirect: (checkoutId: string) => Promise<DirectCheckoutResponse>;
        getSession: (sessionToken: string) => Promise<CheckoutSessionCreated>;
        getIntegrationSession: (sessionToken: string) => Promise<IntegrationCheckoutSessionDetail>;
        applyCoupon: (sessionToken: string, couponCode: string, options?: {
            customerEmail?: string;
        }) => Promise<CheckoutSessionCreated>;
        removeCoupon: (sessionToken: string) => Promise<CheckoutSessionCreated>;
        updateCountry: (sessionToken: string, billingCountry: string) => Promise<CheckoutSessionCreated>;
        verify: (sessionToken: string) => Promise<CheckoutVerificationResult>;
        cancel: (sessionToken: string) => Promise<CheckoutSessionCreated>;
    };
    readonly coupons: {
        validate: (input: {
            product_slug?: string;
            plan_code?: string;
            plan_id?: string;
            billing_interval: BillingInterval;
            billing_country: string;
            coupon_code: string;
            external_account_id?: string;
            customer_email?: string;
        }) => Promise<CouponValidationResult>;
    };
    readonly payments: {
        getStatus: (paymentId: string) => Promise<PaymentStatusDetail>;
    };
    readonly customers: {
        link: (input: {
            external_account_id: string;
            external_account_type?: string;
            product_slug?: string;
            email?: string;
            email_verified?: boolean;
            verified_email_link?: boolean;
            customer_id?: string;
            display_name?: string;
            legal_name?: string;
            country_code?: string;
            country_verified?: boolean;
            tax_id?: string;
        }) => Promise<{
            id: string;
            customer_id: string;
            product_id: string;
            external_account_id: string;
        }>;
        createPortalSession: (externalAccountId: string, ttlMinutes?: number, options?: {
            productSlug?: string;
        }) => Promise<PortalSessionCreated>;
        getSubscriptions: (externalAccountId: string, options?: {
            productSlug?: string;
        }) => Promise<SubscriptionSummary[]>;
        getPortalSubscriptions: () => Promise<SubscriptionSummary[]>;
    };
    readonly subscriptions: {
        list: (externalAccountId: string, options?: {
            productSlug?: string;
        }) => Promise<SubscriptionSummary[]>;
        getCancellationEligibility: (subscriptionId: string, options?: {
            externalAccountId?: string;
            productSlug?: string;
        }) => Promise<CancellationEligibility>;
        requestCancellation: (subscriptionId: string, input: {
            external_account_id: string;
            reason?: string;
            product_slug?: string;
            metadata?: Record<string, unknown>;
        }) => Promise<CancellationRequestRecord>;
        listCancellationRequests: (externalAccountId: string, options?: {
            productSlug?: string;
        }) => Promise<CancellationRequestRecord[]>;
    };
    readonly entitlements: {
        get: (productSlug: string, options?: {
            externalAccountId?: string;
            fresh?: boolean;
        }) => Promise<EntitlementsResponse>;
        getUsage: (productSlug: string, options?: {
            externalAccountId?: string;
        }) => Promise<UsageResponse>;
        recordUsage: (productSlug: string, input: {
            external_account_id: string;
            feature_code: string;
            quantity: number;
            idempotency_key: string;
            overage_policy?: 'block' | 'notify_only' | 'allow_overage';
            metadata?: Record<string, unknown>;
        }) => Promise<{
            duplicate: boolean;
            limit_reached: boolean;
            summary: {
                used_quantity: number;
                quota_limit: number | null;
            };
        }>;
    };
    readonly webhooks: {
        verifySignature: (params: VerifyWebhookParams) => Promise<boolean>;
    };
    constructor(config: QuickBillingClientConfig);
    getApiVersion(): string;
    setPortalToken(token: string | undefined): void;
    clearCache(): void;
}
declare function createQuickBilling(config: QuickBillingClientConfig): QuickBillingSDK;

export { QuickBillingSDK, type VerifyWebhookParams, createQuickBilling, verifyQuickBillingWebhookSignature };
