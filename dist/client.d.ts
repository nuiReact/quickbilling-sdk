type BillingInterval = 'monthly' | 'quarterly' | 'yearly' | 'one_time' | 'custom';
/**
 * Client-side BYOG routing mode configured on `<QuickBillingProvider>`:
 * - `managed_vault` (default): QuickBilling uses gateway keys stored encrypted in QuickBilling DB.
 * - `own_server`: Routes checkout through your own server (`ownServerCheckoutUrl`), keeping
 *   payment gateway credentials strictly in your own server `.env` (zero DB storage in QuickBilling).
 */
type GatewayMode = 'managed_vault' | 'own_server';
/** Backend `gateway_accounts.integration_mode` value. */
type GatewayIntegrationMode = 'platform_managed' | 'merchant_managed' | 'merchant_proxy';
type SubscriptionState = 'incomplete' | 'pending' | 'trialing' | 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired' | 'none';
type CheckoutSessionStatus = 'open' | 'processing' | 'pending' | 'succeeded' | 'failed' | 'cancelled' | 'expired' | 'refunded' | 'partially_refunded';
type DirectCheckoutStatus = CheckoutSessionStatus | 'created';
interface DirectCheckoutCustomerInput {
    name?: string;
    email?: string;
    phone?: string;
    legal_name?: string;
    state?: string;
    tax_id?: string;
    external_account_id?: string;
}
interface CreateDirectCheckoutInput {
    /** Product or service name displayed on hosted checkout and automatic invoice line item */
    name: string;
    /** Optional product or service description */
    description?: string;
    /** Integer amount in minor currency units (e.g. paise / cents) */
    amount?: number;
    /** Explicit integer amount in minor currency units */
    amount_minor?: number;
    /** CamelCase alias for amount_minor */
    amountMinor?: number;
    /** ISO-3166-1 alpha-2 country code (e.g. 'IN', 'US') */
    country: string;
    /** Optional ISO-4217 currency code (e.g. 'INR', 'USD') */
    currency?: string;
    customer?: DirectCheckoutCustomerInput;
    successUrl?: string;
    success_url?: string;
    return_url?: string;
    cancelUrl?: string;
    cancel_url?: string;
    expiresInMinutes?: number;
    expires_in_minutes?: number;
    gatewayMode?: GatewayMode | GatewayIntegrationMode;
    gateway_mode?: GatewayMode | GatewayIntegrationMode;
    metadata?: Record<string, unknown>;
    idempotencyKey?: string;
    idempotency_key?: string;
}
interface DirectCheckoutPaymentSummary {
    id: string;
    status: string;
    gateway_provider: string;
    gateway_payment_ref: string;
    gateway_order_ref: string | null;
    amount_minor: number;
    refunded_amount_minor: number;
    currency: string;
    payment_method_type: string | null;
    paid_at: string | null;
}
interface DirectCheckoutInvoiceSummary {
    id: string;
    invoice_number: string;
    status: string;
    total_minor: number;
    currency: string;
    issued_at: string | null;
}
interface DirectCheckoutResponse {
    checkout_id: string;
    checkoutId: string;
    session_id: string;
    checkout_type: 'direct';
    checkout_url: string;
    checkoutUrl: string;
    status: DirectCheckoutStatus;
    name: string;
    description: string | null;
    amount_minor: number;
    amountMinor: number;
    subtotal_minor: number;
    tax_minor: number;
    total_minor: number;
    totalMinor: number;
    currency: string;
    country: string;
    tax_breakdown: TaxBreakdown | null;
    customer: Record<string, unknown> | null;
    customer_id: string | null;
    gateway_provider: string;
    gateway_order_id: string | null;
    integration_mode: GatewayIntegrationMode;
    success_url: string | null;
    successUrl: string | null;
    cancel_url: string | null;
    cancelUrl: string | null;
    metadata: Record<string, unknown>;
    payment: DirectCheckoutPaymentSummary | null;
    invoice: DirectCheckoutInvoiceSummary | null;
    expires_at: string;
    expiresAt: string;
    completed_at: string | null;
    created_at: string;
}
interface PriceItem {
    id: string;
    currency: string;
    billing_interval: BillingInterval;
    interval_count: number;
    unit_amount_minor: number;
    unit_amount_decimal: string;
    formatted: string;
    introductory_amount_minor?: number | null;
    introductory_cycles?: number | null;
    is_one_time: boolean;
    version: number;
}
interface PlanFeatureGrant {
    feature_id: string;
    code: string;
    name: string;
    value_type: 'boolean' | 'numeric_limit' | 'quota' | 'config';
    unit: string | null;
    is_enabled: boolean;
    limit_value: number | null;
    is_unlimited: boolean;
    config_value?: Record<string, unknown> | null;
    display_label: string | null;
}
interface PlanItem {
    id: string;
    code: string;
    name: string;
    description: string | null;
    display_order: number;
    is_recommended: boolean;
    is_custom_enterprise: boolean;
    contact_sales_url: string | null;
    trial_days: number;
    comparison_highlights: string[];
    prices: Record<string, PriceItem>;
    features: PlanFeatureGrant[];
}
interface PricingCatalogue {
    product: {
        id: string;
        slug: string;
        name: string;
        description: string | null;
        logo_url: string | null;
        website_url: string | null;
        support_url: string | null;
        default_currency: string;
        supported_currencies: string[];
        supported_intervals: BillingInterval[];
        branding_config: Record<string, string>;
        checkout_config: Record<string, unknown>;
    };
    billing_resolution: {
        country_code: string;
        currency: string;
        source: string;
        is_verified: boolean;
    };
    plans: PlanItem[];
    feature_catalogue: Array<{
        id: string;
        code: string;
        name: string;
        description: string | null;
        value_type: string;
        unit: string | null;
        is_metered: boolean;
    }>;
}
interface FeatureEntitlementDetail {
    code: string;
    name: string;
    value_type: string;
    unit: string | null;
    enabled: boolean;
    limit: number | null;
    unlimited: boolean;
    config: Record<string, unknown> | null;
    used: number | null;
    remaining: number | null;
    source: 'plan' | 'override' | 'none';
    override_expires_at: string | null;
}
interface EntitlementsResponse {
    product: string;
    customer_id: string;
    subscription_id: string | null;
    subscription_status: SubscriptionState;
    has_active_access: boolean;
    plan: {
        id: string;
        code: string;
        name: string;
    } | null;
    currency: string | null;
    period_start: string | null;
    period_end: string | null;
    grace_period_ends_at: string | null;
    enabled_features: string[];
    limits: Record<string, number | 'unlimited' | null>;
    current_usage: Record<string, number>;
    remaining_usage: Record<string, number | null>;
    features: Record<string, FeatureEntitlementDetail>;
    evaluated_at: string;
}
interface UsageResponse {
    product: string;
    subscription_status: SubscriptionState;
    period_start: string | null;
    period_end: string | null;
    limits: Record<string, number | 'unlimited' | null>;
    current_usage: Record<string, number>;
    remaining_usage: Record<string, number | null>;
}
interface SubscriptionSummary {
    id: string;
    customer_id: string;
    product_id: string;
    plan_id: string;
    currency: string;
    amount_minor: number;
    billing_interval: BillingInterval;
    status: SubscriptionState;
    starts_at: string | null;
    current_period_start: string | null;
    current_period_end: string | null;
    next_billing_at: string | null;
    cancel_at_period_end: boolean;
    expires_at: string | null;
    product?: {
        id: string;
        slug: string;
        name: string;
    };
    plan?: {
        id: string;
        code: string;
        name: string;
    };
}
interface AppliedCouponSummary {
    id: string;
    code: string;
    name: string | null;
    discount_type: 'percentage' | 'fixed_amount' | string | null;
    percent_bps: number | null;
    amount_minor: number | null;
    discount_minor: number;
    is_automatic: boolean;
    was_capped: boolean;
}
interface DiscountBreakdown {
    coupon_id: string;
    code: string;
    name: string;
    discount_type: 'percentage' | 'fixed_amount' | string;
    percent_bps: number | null;
    amount_minor: number | null;
    max_discount_minor?: number | null;
    min_order_minor?: number | null;
    duration?: 'once' | 'repeating' | 'forever' | string;
    duration_in_cycles?: number | null;
    discount_minor: number;
    currency: string;
    was_capped: boolean;
    is_automatic: boolean;
}
interface TaxBreakdown {
    tax_minor: number;
    currency: string;
    effective_rate_bps: number;
    is_inclusive: boolean;
    disclaimer?: string | null;
    breakdown?: Array<{
        tax_configuration_id?: string;
        tax_name: string;
        country_code?: string;
        region_code?: string | null;
        rate_bps: number;
        is_inclusive?: boolean;
        tax_minor: number;
        currency?: string;
    }>;
}
interface CheckoutSessionCreated {
    id?: string;
    token: string;
    checkout_type?: 'catalog' | 'direct';
    item_name?: string | null;
    item_description?: string | null;
    status?: CheckoutSessionStatus;
    hosted_checkout_url?: string;
    billing_country?: string;
    currency: string;
    subtotal_minor?: number;
    discount_minor?: number;
    tax_minor?: number;
    total_minor: number;
    tax_breakdown?: TaxBreakdown | null;
    discount_breakdown?: DiscountBreakdown | null;
    applied_coupon?: AppliedCouponSummary | null;
    coupon_cleared_reason?: string | null;
    gateway_provider?: string;
    gateway_order_id?: string | null;
    integration_mode?: GatewayIntegrationMode;
    expires_at: string;
    completed_at?: string | null;
    return_url?: string | null;
    cancel_url?: string | null;
    subscription?: {
        id: string;
        status: SubscriptionState;
        current_period_start: string | null;
        current_period_end: string | null;
    } | null;
}
interface IntegrationCheckoutSessionCreated {
    session_token: string;
    hosted_checkout_url: string;
    currency: string;
    subtotal_minor: number;
    discount_minor: number;
    tax_minor: number;
    total_minor: number;
    coupon_code: string | null;
    gateway_provider?: string;
    integration_mode?: GatewayIntegrationMode;
    expires_at: string;
}
interface IntegrationCheckoutSessionDetail {
    id: string;
    token: string;
    status: CheckoutSessionStatus;
    billing_country: string;
    currency: string;
    subtotal_minor: number;
    discount_minor: number;
    tax_minor: number;
    total_minor: number;
    coupon_code: string | null;
    discount_breakdown: DiscountBreakdown | null;
    gateway_provider: string;
    gateway_order_id: string | null;
    subscription_id: string | null;
    subscription_status: SubscriptionState | null;
    expires_at: string;
    completed_at: string | null;
}
interface CheckoutVerificationResult {
    session: CheckoutSessionCreated;
    verified_paid: boolean;
    subscription_status: SubscriptionState | null;
    invoice?: {
        id: string;
        invoice_number: string;
        status: string;
        total_minor: number;
        currency: string;
        issued_at: string | null;
    } | null;
}
interface CouponValidationResult {
    valid: boolean;
    coupon: DiscountBreakdown;
    currency: string;
    billing_country: string;
    subtotal_minor: number;
    discount_minor: number;
    taxable_minor: number;
    tax_minor: number;
    total_minor: number;
    tax_breakdown: TaxBreakdown;
}
interface PaymentEventRecord {
    id: string;
    event_type: string;
    from_status: string | null;
    to_status: string;
    gateway_reference: string | null;
    message: string | null;
    occurred_at: string;
}
interface PaymentStatusDetail {
    id: string;
    checkout_session_id: string | null;
    subscription_id: string | null;
    invoice_id: string | null;
    customer_id: string;
    product_id: string | null;
    gateway_provider: string;
    gateway_payment_ref: string;
    gateway_order_ref: string | null;
    amount_minor: number;
    refunded_amount_minor: number;
    currency: string;
    status: 'pending' | 'succeeded' | 'failed' | 'partially_refunded' | 'refunded' | string;
    payment_method_type: string | null;
    paid_at: string | null;
    refunds?: Array<{
        id: string;
        amount_minor: number;
        currency: string;
        status: string;
        reason: string | null;
        gateway_refund_ref: string | null;
        refunded_at: string | null;
    }>;
    events?: PaymentEventRecord[];
    created_at: string;
}
interface PortalSessionCreated {
    portal_token: string;
    portal_url: string;
    expires_at: string;
}
interface CreditNoteSummary {
    id: string;
    credit_note_number: string;
    invoice_id: string;
    refund_id: string | null;
    currency: string;
    amount_minor: number;
    status: 'issued' | 'pending' | string;
    reason: string | null;
    issued_at: string;
    metadata?: {
        document_type?: string;
        invoice_number?: string;
        gateway_provider?: string;
        gateway_refund_ref?: string;
        gateway_payment_ref?: string;
    } | null;
}
interface CancellationRequestRecord {
    id: string;
    subscription_id: string;
    customer_id: string;
    product_id: string;
    payment_id: string | null;
    refund_id: string | null;
    credit_note_id: string | null;
    status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
    policy_window_days: number;
    window_started_at: string | null;
    window_ends_at: string | null;
    is_within_window: boolean;
    refund_eligible: boolean;
    refundable_amount_minor: number;
    currency: string;
    reason: string | null;
    requested_by_actor_type: string;
    requested_at: string;
    reviewed_at: string | null;
    admin_notes: string | null;
    cancel_mode: 'immediate' | 'at_period_end' | null;
    refund?: {
        id: string;
        amount_minor: number;
        currency: string;
        status: string;
        gateway_provider: string;
        gateway_refund_ref: string | null;
        refunded_at: string | null;
    } | null;
    credit_note?: CreditNoteSummary | null;
}
interface CancellationEligibility {
    subscription_id: string;
    subscription_status: SubscriptionState;
    policy_window_days: number;
    window_started_at: string;
    window_ends_at: string;
    is_within_window: boolean;
    days_remaining: number;
    refund_eligible: boolean;
    refundable_amount_minor: number;
    currency: string;
    payment_id: string | null;
    gateway_provider: string | null;
    can_request_cancellation: boolean;
    pending_request: CancellationRequestRecord | null;
    latest_request: CancellationRequestRecord | null;
}

declare class QuickBillingError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: Record<string, string[]> | undefined;
    constructor(message: string, status: number, code?: string, details?: Record<string, string[]> | undefined);
}
declare class QuickBillingTimeoutError extends QuickBillingError {
    constructor(timeoutMs: number);
}
interface QuickBillingClientConfig {
    baseUrl: string;
    publishableKey?: string;
    apiKey?: string;
    portalToken?: string;
    apiVersion?: string;
    timeoutMs?: number;
    cacheTtlMs?: number;
    fetchImpl?: typeof fetch;
}
declare const DEFAULT_API_VERSION = "2026-05";
declare const DEFAULT_TIMEOUT_MS = 15000;
declare class QuickBillingClient {
    private readonly baseUrl;
    private readonly publishableKey?;
    private readonly apiKey?;
    private portalToken?;
    private readonly apiVersion;
    private readonly timeoutMs;
    private readonly cacheTtlMs;
    private readonly fetchImpl;
    private readonly cache;
    constructor(config: QuickBillingClientConfig);
    getApiVersion(): string;
    setPortalToken(token: string | undefined): void;
    clearCache(): void;
    getPricing(productSlug: string, options?: {
        country?: string;
        workspaceSlug?: string;
        env?: 'development' | 'production';
        bypassCache?: boolean;
    }): Promise<PricingCatalogue>;
    resolveCountry(options?: {
        product?: string;
        country?: string;
    }): Promise<{
        country_code: string;
        currency: string;
        source: string;
        is_verified: boolean;
    }>;
    createPublicCheckoutSession(input: {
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
    }): Promise<CheckoutSessionCreated>;
    getCheckoutSession(sessionToken: string): Promise<CheckoutSessionCreated>;
    updateCheckoutCountry(sessionToken: string, billingCountry: string): Promise<CheckoutSessionCreated>;
    applyCoupon(sessionToken: string, couponCode: string, options?: {
        customerEmail?: string;
    }): Promise<CheckoutSessionCreated>;
    removeCoupon(sessionToken: string): Promise<CheckoutSessionCreated>;
    verifyCheckoutSession(sessionToken: string): Promise<CheckoutVerificationResult>;
    cancelCheckoutSession(sessionToken: string): Promise<CheckoutSessionCreated>;
    /**
     * Validates a coupon against product/plan/interval/country and returns exact server-computed totals.
     * Automatically uses `/integration/coupons/validate` when initialized with a server `apiKey`,
     * or `/checkout/coupons/validate` with `publishableKey` in browser contexts.
     */
    validateCoupon(input: {
        product_slug?: string;
        plan_code?: string;
        plan_id?: string;
        billing_interval: BillingInterval;
        billing_country: string;
        coupon_code: string;
        external_account_id?: string;
        customer_email?: string;
    }): Promise<CouponValidationResult>;
    getEntitlements(productSlug: string, options?: {
        externalAccountId?: string;
        fresh?: boolean;
    }): Promise<EntitlementsResponse>;
    getUsage(productSlug: string, options?: {
        externalAccountId?: string;
    }): Promise<UsageResponse>;
    getPortalSubscriptions(): Promise<SubscriptionSummary[]>;
    /**
     * Evaluates server-side 14-day trial/cancellation & refund eligibility for a customer subscription.
     */
    getCancellationEligibility(subscriptionId: string): Promise<CancellationEligibility>;
    /**
     * Submits a 14-day cancellation request from a customer's Settings page for QuickBilling admin review.
     */
    requestSubscriptionCancellation(subscriptionId: string, input?: {
        reason?: string;
    }): Promise<CancellationRequestRecord>;
    getPortalCancellationRequests(): Promise<CancellationRequestRecord[]>;
    getPortalRefundReceiptPdfUrl(invoiceId: string, creditNoteId: string): string;
    linkCustomer(input: {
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
    }): Promise<{
        id: string;
        customer_id: string;
        product_id: string;
        external_account_id: string;
    }>;
    createIntegrationCheckoutSession(input: {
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
    }): Promise<IntegrationCheckoutSessionCreated>;
    getIntegrationCheckoutSession(sessionToken: string): Promise<IntegrationCheckoutSessionDetail>;
    getPaymentStatus(paymentId: string): Promise<PaymentStatusDetail>;
    createPortalSession(externalAccountId: string, ttlMinutes?: number, options?: {
        productSlug?: string;
    }): Promise<PortalSessionCreated>;
    getProductSubscriptions(externalAccountId: string, options?: {
        productSlug?: string;
    }): Promise<SubscriptionSummary[]>;
    /**
     * Server-side 14-day cancellation & refund eligibility check (requires qb_sec_* apiKey).
     */
    getIntegrationCancellationEligibility(subscriptionId: string, options?: {
        externalAccountId?: string;
        productSlug?: string;
    }): Promise<CancellationEligibility>;
    /**
     * Server-side 14-day cancellation request submission (requires qb_sec_* apiKey).
     */
    requestIntegrationCancellation(subscriptionId: string, input: {
        external_account_id: string;
        reason?: string;
        product_slug?: string;
        metadata?: Record<string, unknown>;
    }): Promise<CancellationRequestRecord>;
    getIntegrationCancellationRequests(externalAccountId: string, options?: {
        productSlug?: string;
    }): Promise<CancellationRequestRecord[]>;
    recordUsageEvent(productSlug: string, input: {
        external_account_id: string;
        feature_code: string;
        quantity: number;
        idempotency_key: string;
        overage_policy?: 'block' | 'notify_only' | 'allow_overage';
        metadata?: Record<string, unknown>;
    }): Promise<{
        duplicate: boolean;
        limit_reached: boolean;
        summary: {
            used_quantity: number;
            quota_limit: number | null;
        };
    }>;
    /**
     * Creates an ad hoc Direct Checkout session without requiring a catalog product or pricing plan.
     * Server-only: requires a workspace secret `apiKey` (`qb_sec_*`).
     */
    createDirectCheckout(input: CreateDirectCheckoutInput): Promise<DirectCheckoutResponse>;
    /**
     * Fetches an existing Direct Checkout session and its settled payment / invoice status.
     * Server-only: requires a workspace secret `apiKey` (`qb_sec_*`).
     */
    getDirectCheckout(checkoutId: string): Promise<DirectCheckoutResponse>;
    private request;
    private getCached;
    private setCached;
}
declare function normalizeApiBaseUrl(raw: string): string;
declare function formatMinorCurrency(amountMinor: number, currency: string): string;

export { type AppliedCouponSummary, type BillingInterval, type CancellationEligibility, type CancellationRequestRecord, type CheckoutSessionCreated, type CheckoutSessionStatus, type CheckoutVerificationResult, type CouponValidationResult, type CreateDirectCheckoutInput, type CreditNoteSummary, DEFAULT_API_VERSION, DEFAULT_TIMEOUT_MS, type DirectCheckoutCustomerInput, type DirectCheckoutInvoiceSummary, type DirectCheckoutPaymentSummary, type DirectCheckoutResponse, type DirectCheckoutStatus, type DiscountBreakdown, type EntitlementsResponse, type FeatureEntitlementDetail, type GatewayIntegrationMode, type GatewayMode, type IntegrationCheckoutSessionCreated, type IntegrationCheckoutSessionDetail, type PaymentEventRecord, type PaymentStatusDetail, type PlanFeatureGrant, type PlanItem, type PortalSessionCreated, type PriceItem, type PricingCatalogue, QuickBillingClient, type QuickBillingClientConfig, QuickBillingError, QuickBillingTimeoutError, type SubscriptionState, type SubscriptionSummary, type TaxBreakdown, type UsageResponse, formatMinorCurrency, normalizeApiBaseUrl };
