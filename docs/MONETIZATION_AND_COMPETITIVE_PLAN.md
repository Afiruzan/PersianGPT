# PersianGPT — Monetization and Competitive Product Plan

**Prepared:** 2026-12-09  
**Status:** Product/engineering specification. No billing or payment processing is active yet.

## 1. Product decision

PersianGPT should not compete only by putting a Persian skin over one model. Its defensible position should be:

1. Persian-first UX: excellent RTL, Persian/English mixed text, natural Persian writing, local calendar/number conventions, and low-friction onboarding.
2. Trust and transparency: show the actual model used, disclose limitations, never silently downgrade a selected model, and distinguish generated facts from cited web evidence.
3. Useful workspaces: research with sources, document/file analysis, coding help, writing tools, and exportable results.
4. Predictable spending: visible credit balance and per-feature cost before expensive operations; no misleading "unlimited" promise.
5. Accessibility and performance: fast lightweight chat, mobile-first UI, keyboard support, and graceful handling of provider outages.

These are product goals, not claims that the current MVP already provides them.

## 2. Competitive snapshot

Public pages reviewed on 2026-12-09:

| Product | Publicly advertised strengths | Implication for PersianGPT |
|---|---|---|
| GapGPT | Multi-model access, image generation, voice, translation, file processing, app, Iranian payment gateway, free entry tier; a recent third-party pricing article lists personal and organizational tiers. | A text-only single-model chat is not enough to compete on feature breadth. |
| ZarinGPT | Credit-based monthly tiers, multiple model providers, image/video/audio/music studios, file storage, Iranian card payment. | Transparent usage credits and multimodal expansion are established market expectations. |
| Zigo AI | Model catalog across chat, image, video, audio, music and 3D; per-token or per-generation prices. | Users may value model choice and explicit per-model costs. |
| OmidGPT | Multi-model access, pay-as-you-go and monthly credits, files, web, images and integrations, Zarinpal checkout. | Flexible top-ups can be more approachable than forcing a subscription. |
| Porsak | Credit wallet, multi-model answers side-by-side, specialist assistants, toman payment. | Answer comparison and focused assistants are promising differentiation opportunities. |

Reference pages:
- https://gogpt.online/
- https://www.mobinhost.com/mag/what-is-gapgpt/
- https://zaringpt.com/
- https://zigoai.ir/fa/models
- https://www.omidgpt.ir/
- https://porsak.com/

Advertised features and prices can change. They have not been independently tested; this is a public-positioning snapshot, not a quality ranking.

## 3. Recommended monetization model

Use a hybrid model, not an "unlimited AI" subscription:

- **Free:** small daily allowance on an economical model, enough to evaluate Persian quality.
- **Credit top-up:** one-time purchase for occasional users; show estimated cost before image, file, research, or premium-model operations.
- **Plus:** monthly plan that grants a defined monthly credit allowance and access to standard tools.
- **Pro:** larger monthly credit allowance, higher usage ceilings, priority queue only if infrastructure can actually support it.
- **Teams (later):** shared wallet, member roles, spending limits, and invoice history.

Do not publish final toman prices until the actual provider costs, payment fees, tax obligations, and support/refund costs are known. Do not promise unlimited usage or carry-over until the accounting rules are implemented and tested.

## 4. Required technical foundation before taking money

The current MVP is anonymous. Its chat history is stored in browser localStorage, and its abuse limit is IP-based. This is not sufficient for paid accounts, reliable credit accounting, or purchase history.

Required backend work:

1. Identity: secure account identity and session management. Do not rely on localStorage or IP address as a user identity.
2. Database: Cloudflare D1 (or another approved persistent database) for users, plans, balances, immutable credit-ledger entries, payment attempts, and webhook events.
3. Credit ledger: append-only transactions; never update a balance without a corresponding ledger entry. Use integer minor units for money and integer credits.
4. Payment adapter: server-side payment creation, signed/verified callback, server-to-server verification with the gateway, idempotency, duplicate callback protection, and refund/reversal handling.
5. Entitlements: server checks plan, balance, operation type, and rate limits before calling the model. The browser must never decide its own paid quota.
6. Cost controls: per-model and per-tool cost table, maximum output bounds, per-user/day caps, global spend alarms, and emergency disable switch.
7. Receipts and support: payment history, transaction status, cancellation/refund policy, and a support/contact route.
8. Privacy and legal: public terms, privacy notice, retention policy, and jurisdiction-appropriate business/tax review before accepting real payments.

Never store card numbers, CVV, or banking credentials. Use the gateway's hosted checkout.

## 5. Payment integration boundary

Preferred initial gateway for an Iran-focused launch: Zarinpal, subject to the owner's merchant account eligibility and current gateway terms. Keep the payment provider behind a small adapter so another licensed gateway can be added later.

Required owner-side prerequisite: a merchant account and its server-side merchant identifier/credentials. Credentials must be entered only into Cloudflare Worker secrets, never committed to GitHub or embedded in browser code. A developer cannot create or verify the owner's merchant account on their behalf.

Until the gateway credentials and account are available, the UI may present plan information as a preview, but checkout must remain clearly marked unavailable. Never display a fake successful payment.

## 6. Differentiation roadmap

### P0 — safe commercial foundation
- D1 schema and migrations.
- Account/session design.
- Credit ledger and server-enforced quotas.
- Payment adapter + sandbox tests.
- Payment history and transparent plan page.
- Terms, privacy, refund, and support pages.
- Abuse controls and spend monitoring.

### P1 — reasons to choose PersianGPT
- Compare answers from multiple models side by side, with model names visible.
- Persian research mode with web sources and clickable citations.
- Document upload and analysis (PDF, DOCX, XLSX) with explicit file retention controls.
- High-quality Markdown/code rendering, copy/export to DOCX/PDF/Markdown.
- Persian writing modes: academic, administrative, business, educational, and plain-language rewriting.
- Saved specialist assistants and reusable prompt templates.
- Shareable conversation links with privacy controls.

### P2 — expansion only after cost and reliability validation
- Voice input/output.
- Image generation and image understanding.
- Presentation and spreadsheet generation.
- Team workspaces and API access.

## 7. Acceptance gates

Do not launch paid checkout until all gates pass:

- A real account can sign up, sign in, and recover access securely.
- A successful sandbox payment grants exactly one entitlement/credit transaction.
- Invalid, cancelled, expired, duplicated, replayed, and forged callbacks grant no credits.
- Gateway verification is performed server-to-server.
- A paid request cannot exceed its server-side credit balance.
- Failed model requests follow a documented refund/release policy.
- Two concurrent requests cannot overspend the same balance.
- Secrets are absent from frontend bundles and Git history.
- Pricing and terms clearly state quotas, model access, expiry, refunds, and limitations.
- End-to-end tests pass against the deployed Worker and database.

## 8. Current constraints and honest status

- Existing model integration: Cloudflare Workers AI, `@cf/zai-org/glm-4.7-flash`.
- Existing chat history: browser localStorage, not account-synced.
- Existing rate limit: approximate Cloudflare per-IP limiter, not a paid quota system.
- No account system, payment gateway, database-backed wallet, or billing flow is currently present in the inspected source.
- This document does not activate billing and must not be presented as a completed monetization feature.
- No paid infrastructure or provider spend should be introduced without explicit owner approval.
