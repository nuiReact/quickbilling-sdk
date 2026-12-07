import { QuickBillingSDK, VerifyWebhookParams } from './index.js';
export * from './client';
export { DEFAULT_API_VERSION, DEFAULT_TIMEOUT_MS, QuickBillingError, QuickBillingTimeoutError, formatMinorCurrency } from './client';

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

export { QuickBillingSDK, type QuickBillingServerConfig, VerifyWebhookParams, createQuickBillingServer, verifyWebhookSignature };
