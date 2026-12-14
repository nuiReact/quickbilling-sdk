# QuickBilling SDK (`@nuipath/quickbilling-sdk`)

Official compiled JavaScript, TypeScript, and React 18/19 SDK for **QuickBilling** — covering server checkout orchestration, browser pricing & coupon previews, 14-day subscription cancellations, entitlements, usage metering, webhook HMAC-SHA256 verification, and drop-in React UI components.

---

## Installation (Zero Config, Works Everywhere)

Install directly from this public compiled SDK repository — **no `.npmrc`, no auth token, and works automatically on Vercel, Netlify, Railway, Render, Docker, and GitHub Actions**:

```bash
# Latest release
npm install github:nuiReact/quickbilling-sdk

# Or pin to a specific release tag (recommended for production)
npm install github:nuiReact/quickbilling-sdk#v0.3.0
```

*(Also works with `pnpm add github:nuiReact/quickbilling-sdk` and `yarn add github:nuiReact/quickbilling-sdk`.)*

---

## Entrypoints

| Import Path | Runtime | Contents |
|---|---|---|
| `@nuipath/quickbilling-sdk/server` | Node.js / Server Actions / API Routes | `createQuickBillingServer`, `verifyWebhookSignature` (`qb_sec_*`) |
| `@nuipath/quickbilling-sdk/browser` | Browser (React / Next.js / Vite) | `createQuickBillingBrowser` (`qb_pub_*`, blocks secret keys) |
| `@nuipath/quickbilling-sdk/react` | React 18 & 19 (`'use client';`) | `QuickBillingProvider`, `PricingTable`, `CheckoutButton`, `CancelSubscriptionButton`, `FeatureGate`, `UsageIndicator`, `BillingPortalButton`, `usePricing`, `useCoupon`, `useCheckout`, `useCancellation`, `useSubscription`, `useEntitlements`, `useUsage` |
| `@nuipath/quickbilling-sdk/client` | Any JS/TS runtime | Low-level zero-dependency `QuickBillingClient` & all TypeScript types |

---

## Quick Start — Next.js / React / Vite

### 1. Wrap your app with `<QuickBillingProvider>`

```tsx
'use client';

import {
  QuickBillingProvider,
  PricingTable,
  CancelSubscriptionButton,
} from '@nuipath/quickbilling-sdk/react';

export function BillingProvider({
  children,
  customerPortalToken,
}: {
  children: React.ReactNode;
  customerPortalToken?: string;
}) {
  return (
    <QuickBillingProvider
      publishableKey={process.env.NEXT_PUBLIC_QUICKBILLING_PUBLISHABLE_KEY!}
      product="my-saas-app"
      apiBaseUrl={process.env.NEXT_PUBLIC_QUICKBILLING_API_URL!}
      hostedBillingUrl={process.env.NEXT_PUBLIC_QUICKBILLING_URL!}
      customerPortalToken={customerPortalToken}
    >
      {children}
    </QuickBillingProvider>
  );
}
```

### 2. Render Pricing Table & 14-Day Cancellation in Settings

```tsx
// Pricing page
<PricingTable currency="auto" intervals={['monthly', 'yearly']} />

// User Settings -> Billing (14-day free trial / cancellation request flow)
<CancelSubscriptionButton
  onRequested={(req) => console.log('Cancellation requested:', req.id)}
/>
```

### 3. Trusted Server Checkout & Webhook Verification

```ts
import {
  createQuickBillingServer,
  verifyWebhookSignature,
} from '@nuipath/quickbilling-sdk/server';

const qb = createQuickBillingServer({
  baseUrl: process.env.QUICKBILLING_API_URL!,
  apiKey: process.env.QUICKBILLING_API_KEY!, // qb_sec_live_* (server-only!)
});

const session = await qb.checkout.createSession({
  external_account_id: 'org_123',
  plan_code: 'growth',
  billing_interval: 'monthly',
  billing_country: 'IN',
  coupon_code: 'SAVE20',
  return_url: 'https://yourapp.com/billing/success',
});
```

---

## Direct Checkout (No Product Required)

Collect one-time payments and issue merchant-branded PDF invoices automatically **without creating catalog products, pricing plans, or subscription configurations first**.

Direct Checkout is designed for one-time services, project milestones, consulting retainers, custom invoices, and ad hoc payments. It does **not** create subscriptions or feature entitlements.

### How It Works End-to-End

1. **Your backend calls `quickbilling.checkout.create(...)`** using your workspace secret API key (`qb_sec_test_*` for Development or `qb_sec_live_*` for Production).
2. **SDK validates inputs & sends `POST /api/v1/checkout/direct`** with `X-QuickBilling-Api-Key` (and optional `Idempotency-Key`).
3. **QuickBilling locks the session snapshot** (item name, description, integer minor-unit amount, currency, country, tax, and your workspace's active Cashfree / Razorpay / Stripe gateway) and returns `checkoutId` (`cs_...`) and `checkoutUrl`.
4. **Your frontend redirects the buyer** to `checkout.checkoutUrl`. The buyer cannot tamper with the locked amount, currency, or country.
5. **QuickBilling verifies payment server-side** via signed gateway webhooks or direct gateway status reconciliation (browser redirects alone never mark a payment paid).
6. **Automatic invoice & dashboard visibility**: QuickBilling settles the payment, generates an immutable sequential invoice branded with your workspace billing profile (using your supplied `name` as the line item), and records it under **Billing → Direct Checkout**, **Payments**, and **Invoices** in the matching environment (Development or Production).

### Product Checkout vs Direct Checkout

| Capability | Product Checkout (`createSession`) | Direct Checkout (`create`) |
|---|---|---|
| Catalog product required | Yes | **No** |
| Pricing plan required | Yes | **No** |
| Product / service name | From catalog | Supplied per request |
| Amount | Configured pricing | Supplied per request (integer minor units) |
| One-time payment | Supported | Supported |
| Subscription / entitlements | Existing functionality | Not created |
| Automatic merchant invoice | Supported | Supported |

### Environment Variables (Server-Only)

```bash
QUICKBILLING_API_URL=https://your-quickbilling-api.example.com/api/v1
QUICKBILLING_API_KEY=qb_sec_test_... # or qb_sec_live_... (NEVER expose to browser!)
```

> **Tip:** Make sure you have an active payment gateway (Cashfree, Razorpay, or Stripe) configured for the target currency under **Financial Operations → Gateway Connections** in the same environment (Development or Production) as your secret key.

### 1. Server-Side Setup (Node.js / Express)

```ts
import {
  createQuickBillingServer,
  QuickBillingError,
} from '@nuipath/quickbilling-sdk/server';

const quickbilling = createQuickBillingServer({
  baseUrl: process.env.QUICKBILLING_API_URL!,
  apiKey: process.env.QUICKBILLING_API_KEY!, // qb_sec_* (server-only!)
});

export async function createDirectPaymentLink() {
  try {
    // IMPORTANT: `amount` is in integer minor currency units:
    //   INR: 2500000 = ₹25,000.00 | 25000 = ₹250.00
    //   USD: 4900    = $49.00
    //   JPY: 500     = ¥500
    const checkout = await quickbilling.checkout.create({
      name: 'Website Development',
      description: 'Custom marketing website package',
      amount: 2500000,
      country: 'IN',
      currency: 'INR',
      customer: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+919876543210',
      },
      successUrl: 'https://example.com/payment/success',
      cancelUrl: 'https://example.com/payment/cancel',
      metadata: {
        source: 'website',
        orderId: 'ORD-2026-001',
      },
      idempotencyKey: 'direct_ord_2026_001', // safe retries return the same checkout
    });

    return {
      checkoutId: checkout.checkoutId,   // cs_...
      checkoutUrl: checkout.checkoutUrl, // https://.../checkout/cs_...
    };
  } catch (err) {
    if (err instanceof QuickBillingError) {
      console.error(`QuickBilling error [${err.code}] (${err.status}):`, err.message);
    }
    throw err;
  }
}
```

### 2. Next.js App Router Example (API Route + Client Redirect)

**Server Route Handler (`app/api/checkout/direct/route.ts`):**

```ts
import { NextResponse } from 'next/server';
import { createQuickBillingServer, QuickBillingError } from '@nuipath/quickbilling-sdk/server';

const quickbilling = createQuickBillingServer({
  baseUrl: process.env.QUICKBILLING_API_URL!,
  apiKey: process.env.QUICKBILLING_API_KEY!, // qb_sec_* stays strictly on the server
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Always determine or validate the price on your server — never trust raw browser prices blindly!
    const checkout = await quickbilling.checkout.create({
      name: body.serviceName,
      description: body.description,
      amount: body.amountMinor, // integer minor units (e.g. paise / cents)
      country: body.country ?? 'IN',
      currency: body.currency ?? 'INR',
      customer: {
        name: body.customerName,
        email: body.customerEmail,
      },
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
      metadata: { source: 'nextjs-app' },
    });

    return NextResponse.json({
      checkoutId: checkout.checkoutId,
      checkoutUrl: checkout.checkoutUrl,
    });
  } catch (err) {
    if (err instanceof QuickBillingError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status || 500 });
    }
    return NextResponse.json({ error: 'Unable to create checkout' }, { status: 500 });
  }
}
```

**Client Redirect Button (Browser Component — Zero Secrets):**

```tsx
'use client';

export function PayNowButton() {
  async function handlePay() {
    const res = await fetch('/api/checkout/direct', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceName: 'Website Development',
        amountMinor: 2500000, // ₹25,000.00 INR
        country: 'IN',
        currency: 'INR',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
      }),
    });

    const data = await res.json();
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
    }
  }

  return <button onClick={handlePay}>Pay Now</button>;
}
```

### 3. Checking Payment & Invoice Status Server-Side

Never trust a browser redirect to `successUrl` as proof of payment. Always confirm status server-side using `getDirect()` (or `verify()`) before fulfilling an order:

```ts
const status = await quickbilling.checkout.getDirect(checkoutId);

if (status.status === 'succeeded') {
  console.log('Verified payment:', status.payment?.gateway_payment_ref);
  console.log('Generated invoice:', status.invoice?.invoice_number);
}
```

### 4. Request Parameters (`checkout.create` / `checkout.createDirect`)

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | **Yes** | Service/product name shown on hosted checkout and invoice line item (2–200 chars). |
| `amount` / `amount_minor` / `amountMinor` | `number` | **Yes** | Positive integer in **minor currency units** (no decimals/floats). |
| `country` | `string` | **Yes** | ISO-3166-1 alpha-2 country code (e.g. `'IN'`, `'US'`, `'GB'`, `'DE'`). |
| `currency` | `string` | Optional | ISO-4217 currency code (e.g. `'INR'`, `'USD'`, `'EUR'`). Safely defaults for `IN` → `INR` and `US` → `USD`, or workspace default where supported; requires an active gateway supporting that currency. |
| `description` | `string` | Optional | Optional description shown on checkout & invoice item (max 1000 chars). |
| `customer` | `object` | Optional | `{ name?, email?, phone?, legal_name?, state?, tax_id?, external_account_id? }`. |
| `successUrl` / `success_url` | `string` | Optional | Return URL after verified settlement. |
| `cancelUrl` / `cancel_url` | `string` | Optional | Return URL when customer cancels checkout. |
| `expiresInMinutes` | `number` | Optional | Expiry window in minutes (5–10080, default 60). |
| `gatewayMode` | `string` | Optional | `'managed_vault'` (default) or `'own_server'`. |
| `metadata` | `Record<string, unknown>` | Optional | Key-value metadata persisted on the checkout session. |
| `idempotencyKey` | `string` | Optional | Prevents duplicate checkout sessions on retried requests. |

### 5. Security Guarantees

- **Browser SDK blocks Direct Checkout creation**: `createQuickBillingBrowser()` physically omits `checkout.create` / `checkout.createDirect` and rejects `qb_sec_*` keys so prices can never be forged from the browser.
- **Server-side verification only**: Settlement requires cryptographic gateway webhook verification or direct gateway reconciliation with exact amount and currency match.
