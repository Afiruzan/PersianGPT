# PersianGPT account and billing data model

**Status: design draft only.** The SQL in `migrations/0001_identity_billing.sql` has been committed as a proposed schema, but it has not been applied to a database. There is currently no D1 binding, authentication endpoint, account UI, payment adapter, or entitlement enforcement in the application.

## Tables

- `users`: internal user ID, optional normalized/verified email, market selection, lifecycle timestamps.
- `sessions`: hashes of opaque session tokens only; never store the bearer token itself. Expiry and revocation are server-enforced.
- `entitlements`: server-owned plan and status, market, provider references, and billing period.
- `usage_events`: auditable per-request metering with an idempotent request ID and model usage units.
- `billing_events`: provider event IDs and payload hashes for replay protection and idempotent webhook processing. Raw payment-card data and full webhook payloads are intentionally not stored.

## Security invariants

1. A client must never set its own plan, quota, payment status, or user ID.
2. Chat access must be authenticated and entitlement-checked by the Worker before calling Workers AI.
3. Session tokens must be high-entropy, returned only once, stored hashed in the database, and transmitted only over HTTPS.
4. Billing webhook signatures must be verified before an event is recorded as trusted; the pair (provider, provider_event_id) is unique to prevent duplicate processing.
5. Payment success, cancellation, refund, chargeback, and expiry must be reconciled server-side. Client redirects are not proof of payment.
6. Quota decisions must be atomic or otherwise concurrency-safe; a simple read-then-write counter can be overspent by concurrent requests.
7. Account deletion, retention, export, support access, and audit retention require a documented policy before production use.

## Deliberate implementation boundaries

- No password authentication has been selected. Do not invent a password flow before choosing email verification, OAuth, or another supported identity method.
- No payment provider has been selected. Iran and international billing must remain separate adapters behind a shared entitlement model.
- No D1 database has been provisioned or bound in `wrangler.jsonc`; this migration must not be run against production.
- No prices or quotas are published. Measure actual model costs and abuse rates first.
- The current anonymous chat API remains unchanged by this draft.

## Safe next implementation sequence

1. Confirm the legal operating entity, launch markets, and privacy/data-retention policy.
2. Select the first identity method and session lifecycle.
3. Provision a non-production D1 database and test migration/rollback.
4. Implement authentication and account deletion before cloud history.
5. Add server-side entitlement checks and concurrency-safe usage metering.
6. Select a market-appropriate payment provider and implement signed, idempotent webhooks.
7. Add web and Android account UX; only then enable paid plans.

This schema is a starting point for engineering review, not a claim of production readiness or legal compliance.
