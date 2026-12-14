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

Collect one-time payments and issue invoices automatically **without creating catalog products or pricing plans first**.

| Capability | Product Checkout (`createSession`) | Direct Checkout (`create`) |
|---|---|---|
| Catalog product required | Yes | No |
| Pricing plan required | Yes | No |
| Product / service name | From catalog | Supplied per request |
| Amount | Configured pricing | Supplied per request (integer minor units) |
| One-time payment | Supported | Supported |
| Subscription | Existing functionality | Not created |
| Automatic invoice | Supported | Supported |

```ts
import { createQuickBillingServer, QuickBillingError } from '@nuipath/quickbilling-sdk/server';

const quickbilling = createQuickBillingServer({
  baseUrl: process.env.QUICKBILLING_API_URL!,
  apiKey: process.env.QUICKBILLING_API_KEY!, // qb_sec_* (server-only)
});

try {
  const checkout = await quickbilling.checkout.create({
    name: 'Website Development',
    description: 'Custom marketing website package',
    amount: 25000, // integer minor units (e.g. ₹250.00 INR or $250.00 USD)
    country: 'IN',
    currency: 'INR',
    customer: {
      name: 'John Doe',
      email: 'john@example.com',
    },
    successUrl: 'https://example.com/success',
    cancelUrl: 'https://example.com/cancel',
    metadata: { source: 'website' },
  });

  // Redirect customer to checkout.checkoutUrl
  console.log(checkout.checkoutId, checkout.checkoutUrl);

  // Check payment & generated invoice server-side:
  const verified = await quickbilling.checkout.getDirect(checkout.checkoutId);
  console.log(verified.status, verified.invoice?.invoice_number);
} catch (err) {
  if (err instanceof QuickBillingError) {
    console.error(err.status, err.code, err.message);
  }
}
```

- **Currencies & countries**: `country` must be a valid ISO-3166 alpha-2 code; `currency` validates supported ISO-4217 codes (defaulting safely for `IN` -> `INR` and `US` -> `USD`, or workspace default where supported) and requires an active workspace gateway supporting that currency.
- **Verification & invoicing**: Browser redirects never count as payment proof. QuickBilling settles Direct Checkout strictly from verified gateway evidence / signed webhooks and automatically generates a sequential merchant-branded invoice with your supplied service name.
