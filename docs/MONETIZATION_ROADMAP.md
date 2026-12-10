# PersianGPT — Account and Monetization Roadmap

**Status:** Architecture plan only. No account, payment, subscription, or paid-entitlement code is currently implemented.

## Product principles

- Keep the existing web application available and develop Android independently.
- Preserve a useful free tier.
- Do not embed provider secrets, payment credentials, or entitlement rules in either client.
- Treat the server as the source of truth for identity, usage limits, subscription state, and feature access.
- Keep payment-provider integrations replaceable so Iran-focused and international distribution can use different providers without forking product logic.

## Target architecture

1. **Identity service:** verified email or supported sign-in methods; secure sessions; account deletion and recovery; abuse controls.
2. **User and entitlement database:** user ID, plan, entitlement status, provider reference, renewal/expiry timestamps, and audit events. Do not store raw card data.
3. **Usage metering:** server-side counters for requests, input/output tokens or provider usage units, daily/monthly windows, and per-plan limits. The client must never decide its own quota.
4. **Billing adapters:** provider-specific checkout, webhook verification, refunds/cancellations, and reconciliation. Each adapter maps provider events to the same internal entitlement model.
5. **API authorization:** authenticate each chat request, check plan and quota before inference, record usage after the provider response, and apply per-user plus IP abuse limits.
6. **Client UX:** account/profile, plan comparison, usage indicator, subscription management link, restore-purchase flow where applicable, and clear handling of expired or cancelled plans.

## Market and distribution considerations

### Iran

- Evaluate a legally available Iranian payment service provider and settlement arrangement for the actual operating entity.
- Confirm merchant onboarding, KYC, tax, refund, recurring-payment support, and webhook capabilities before choosing a provider.
- Some local gateways support one-time payments more readily than automatic recurring subscriptions. If recurring billing is unavailable, use a transparent fixed-period access purchase and server-side expiry rather than pretending it is an auto-renewing subscription.
- Check each Iranian Android store's current billing and digital-goods policies before release.

### International

- Select a merchant/payment provider only after confirming the operating entity, country eligibility, supported currencies, tax/VAT obligations, chargeback handling, and payout availability.
- For Google Play distribution, review current Google Play Billing requirements for digital services and subscriptions in each target country. A web checkout must not be assumed permissible inside the Play-distributed app.
- A provider such as Stripe or Paddle is only a candidate where the business entity and product are eligible; availability must not be assumed for an Iran-based operator.

## Suggested plan structure (not yet implemented)

- **Free:** limited daily usage; core chat experience.
- **Plus:** higher usage limits and access to selected premium features.
- **Pro:** higher limits and advanced workflows, subject to model/provider cost controls.

Do not publish numeric quotas or prices until real inference costs, rate-limit behavior, taxes, payment fees, and expected abuse are measured.

## Required implementation order

1. Decide the legal operating entity and initial launch countries.
2. Select the first identity method and data-retention policy.
3. Choose one payment provider for the first market and document its webhook contract.
4. Implement database schema, authentication, server-side entitlements, and metering.
5. Implement billing adapter and verified webhook processing (idempotent, replay-safe, signature-checked).
6. Add web subscription UX and account management.
7. Add Android purchase flows according to the distribution channel's billing policy.
8. Add automated tests for payment lifecycle, refunds, expiry, cancellation, duplicate webhooks, quota boundaries, and unauthorized access.
9. Conduct privacy, security, legal, and store-policy review before enabling paid plans.

## Current release blockers

- No user accounts or cloud-synced history.
- No database-backed entitlement or usage ledger.
- No payment provider integration or verified webhooks.
- No published prices or measured plan economics.
- Privacy and terms pages are initial disclosures and require legal review.
- Store developer accounts, signing ownership, listing assets, and review remain separate tasks.

## Important

Never mark a payment as successful based only on a client redirect or client-side flag. Grant or revoke paid access only after a trusted server-side provider notification or verified purchase receipt, with idempotent processing and an auditable event record.
