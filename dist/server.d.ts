import { QuickBillingSDK, VerifyWebhookParams } from './index.js';
export * from './client';
export { DEFAULT_API_VERSION, DEFAULT_TIMEOUT_MS, QuickBillingError, QuickBillingTimeoutError, formatMinorCurrency } from './client';

declare const PROXY_TIMESTAMP_HEADER = "x-quickbilling-proxy-timestamp";
declare const PROXY_SIGNATURE_HEADER = "x-quickbilling-proxy-signature";
declare const DEFAULT_PROXY_TOLERANCE_SECONDS = 300;
type SupportedProxyProvider = 'cashfree' | 'razorpay' | 'stripe';
interface CashfreeProxyProviderConfig {
    clientId: string;
    clientSecret: string;
    webhookSecret?: string;
    apiVersion?: string;
    /**
     * Optional webhook URL on YOUR server (e.g. "https://api.yourapp.com/api/quickbilling/gateway-webhooks/cashfree")
     * sent as `order_meta.notify_url`. Omit to use the webhook URL configured in your Cashfree dashboard.
     */
    webhookNotifyUrl?: string;
}
interface RazorpayProxyProviderConfig {
    keyId: string;
    keySecret: string;
    webhookSecret?: string;
}
interface StripeProxyProviderConfig {
    secretKey: string;
    publishableKey?: string;
    webhookSecret?: string;
}
interface QuickBillingGatewayProxyConfig {
    /**
     * Signing secret (`qbgw_*`) issued by QuickBilling when creating an Own-Server Middleware
     * (`merchant_proxy`) gateway account. Store in `process.env.QUICKBILLING_GATEWAY_PROXY_SECRET`.
     */
    signingSecret: string;
    /** Replay window tolerance in seconds (defaults to 300). */
    toleranceSeconds?: number;
    /** Optional custom fetch implementation (for tests). */
    fetchImpl?: typeof fetch;
    /**
     * Payment gateway credentials stored strictly in YOUR own server `.env` / Vault.
     * These secrets NEVER leave your server and are NEVER stored in QuickBilling's database.
     */
    providers: {
        cashfree?: CashfreeProxyProviderConfig;
        razorpay?: RazorpayProxyProviderConfig;
        stripe?: StripeProxyProviderConfig;
    };
}
interface GatewayProxyEnvelope {
    action: 'test_connection' | 'create_checkout_session' | 'get_payment_status' | 'capture_payment' | 'refund_payment' | 'create_subscription' | 'get_subscription_status' | 'cancel_subscription' | 'pause_subscription' | 'resume_subscription';
    provider: SupportedProxyProvider;
    environment: 'sandbox' | 'production';
    gateway_account_id?: string | null;
    payload: Record<string, unknown>;
}
interface ExpressLikeRequest {
    body?: unknown;
    rawBody?: string | Buffer;
    headers: Record<string, string | string[] | undefined>;
}
interface ExpressLikeResponse {
    status: (code: number) => ExpressLikeResponse;
    json: (body: unknown) => unknown;
}
interface OwnServerCheckoutRequestBody {
    product_slug?: string;
    plan_code?: string;
    plan_id?: string;
    billing_interval: 'monthly' | 'quarterly' | 'yearly' | 'one_time' | 'custom';
    billing_country: string;
    coupon_code?: string;
    customer_email?: string;
    customer_name?: string;
    customer_legal_name?: string;
    customer_phone?: string;
    external_account_id?: string;
    return_url?: string;
    cancel_url?: string;
    metadata?: Record<string, unknown>;
}
interface OwnServerCheckoutHandlerConfig {
    /** Trusted server SDK created with `createQuickBillingServer({ baseUrl, apiKey })`. */
    sdk: QuickBillingSDK;
    /** Default product slug if not provided in request payload. */
    productSlug?: string;
    /**
     * Resolve the authenticated buyer from your application session / auth cookie.
     * Never trust client-supplied `external_account_id` without verifying your user session.
     */
    resolveCustomer: (request: Request, body: OwnServerCheckoutRequestBody) => Promise<{
        externalAccountId: string;
        email?: string;
        name?: string;
        legalName?: string;
        phone?: string;
    }> | {
        externalAccountId: string;
        email?: string;
        name?: string;
        legalName?: string;
        phone?: string;
    };
}
/**
 * Signs a raw JSON string with HMAC-SHA256 (`v1=<hex>`) over `${timestamp}.${rawBody}`.
 */
declare function signGatewayProxyPayload(params: {
    rawBody: string;
    timestamp: string | number;
    secret: string;
}): string;
/**
 * Verifies an incoming QuickBilling gateway proxy request signature in constant time
 * and enforces the timestamp replay-protection window.
 */
declare function verifyGatewayProxySignature(params: {
    rawBody: string;
    timestamp: string;
    signature: string;
    secret: string;
    toleranceSeconds?: number;
}): boolean;
/**
 * Drop-in own-server payment gateway proxy middleware for BYOG Mode 2 (`merchant_proxy`).
 *
 * Mount this on your own server so QuickBilling NEVER stores your Cashfree, Razorpay,
 * or Stripe API keys in QuickBilling's database.
 */
declare function createQuickBillingGatewayProxy(config: QuickBillingGatewayProxyConfig): {
    handleAction: (rawBody: string, headers: Headers | Record<string, string | string[] | undefined>) => Promise<{
        status: number;
        body: Record<string, unknown>;
    }>;
    handleRequest: (request: Request) => Promise<Response>;
    expressMiddleware: () => (req: ExpressLikeRequest, res: ExpressLikeResponse) => Promise<void>;
    forwardVerifiedWebhook: (params: {
        provider: SupportedProxyProvider;
        rawBody: string;
        headers: Headers | Record<string, string | string[] | undefined>;
        quickBillingWebhookUrl: string;
    }) => Promise<{
        status: number;
        body: unknown;
    }>;
    createWebhookForwarder: (provider: SupportedProxyProvider, quickBillingWebhookUrl: string) => (request: Request) => Promise<Response>;
};
/**
 * Drop-in server checkout route handler paired with
 * `<QuickBillingProvider gatewayMode="own_server" ownServerCheckoutUrl="/api/quickbilling/checkout" />`.
 *
 * Authenticates the buyer via your own app session (`resolveCustomer`), asks QuickBilling to
 * create a server-authoritative checkout session targeting your `merchant_proxy` gateway, and
 * returns the checkout URL to the client SDK.
 */
declare function createOwnServerCheckoutHandler(config: OwnServerCheckoutHandlerConfig): {
    handleRequest: (request: Request) => Promise<Response>;
};

interface QuickBillingServerConfig {
    baseUrl: string;
    apiKey: string;
    apiVersion?: string;
    timeoutMs?: number;
    cacheTtlMs?: number;
    fetchImpl?: typeof fetch;
}
/**
 * Trusted server-only QuickBilling SDK initializer (Next.js Server Actions / Route Handlers, Express, Fastify).
 * Explicitly enforces server-side execution and rejects browser environments or publishable keys.
 */
declare function createQuickBillingServer(config: QuickBillingServerConfig): QuickBillingSDK;
/**
 * Synchronous Node.js HMAC-SHA256 webhook signature verifier using timingSafeEqual.
 */
declare function verifyWebhookSignature(params: VerifyWebhookParams): boolean;

export { type CashfreeProxyProviderConfig, DEFAULT_PROXY_TOLERANCE_SECONDS, type ExpressLikeRequest, type ExpressLikeResponse, type GatewayProxyEnvelope, type OwnServerCheckoutHandlerConfig, type OwnServerCheckoutRequestBody, PROXY_SIGNATURE_HEADER, PROXY_TIMESTAMP_HEADER, type QuickBillingGatewayProxyConfig, QuickBillingSDK, type QuickBillingServerConfig, type RazorpayProxyProviderConfig, type StripeProxyProviderConfig, type SupportedProxyProvider, VerifyWebhookParams, createOwnServerCheckoutHandler, createQuickBillingGatewayProxy, createQuickBillingServer, signGatewayProxyPayload, verifyGatewayProxySignature, verifyWebhookSignature };
