# PersianGPT — Privacy and Security

**Status:** Engineering requirements and current implementation notes; not legal advice or a complete legal privacy policy.

## 1. Data flow

When a visitor submits a message:
1. The browser sends the recent conversation messages to PersianGPT's `/api/chat` endpoint.
2. The Cloudflare Worker validates the request and forwards the conversation to Cloudflare Workers AI for inference.
3. The Worker currently returns a normalized JSON response to the client (non-streaming).

The MVP does not intentionally save chat history to a PersianGPT database. The web app stores up to 30 recent conversations in the browser's localStorage; the Android app stores up to 30 recent conversations and up to 40 messages per conversation in local AsyncStorage. History is local to each browser/device, is not synchronized, and is not an account-based backup. The request content is still transmitted to Cloudflare infrastructure and Workers AI for inference; do not describe the service as fully offline or as never transmitting user data.

## 2. Model provider

The configured model is `@cf/zai-org/glm-4.7-flash`. Cloudflare's model catalog currently marks this model as Zero Data Retention (ZDR). This provider-level designation does not remove the need to review Cloudflare's current service terms, account settings, abuse/security logging, and applicable privacy documentation before launch.

## 3. Secrets

- No model API key is placed in browser code.
- The Worker uses the Cloudflare AI binding rather than a provider key embedded in the repository.
- Never commit account tokens, API keys, or local `.dev.vars` files.

## 4. Implemented safeguards

- Only `POST /api/chat` is accepted.
- Client-supplied system roles are rejected.
- Message count and content lengths are bounded.
- Request body is size-limited.
- A Cloudflare rate-limiting binding is configured at 10 requests per 60 seconds per connecting IP.
- Provider errors are not returned verbatim to visitors.
- Responses include `cache-control: no-store` on JSON errors and `nosniff`.

The built-in Cloudflare rate limiter is approximate, per-location, and can allow bursts beyond its configured threshold. It is not a strict global daily spending cap.

## 5. Remaining launch checks

- [ ] Verify Cloudflare account and model access.
- [ ] Verify the actual model's current retention and privacy terms.
- [ ] Test that chat contents are not written to a PersianGPT database or application logs.
- [x] Publish an initial public privacy notice at `/privacy.html` and link it from the web and Android clients. The notice explains local history, transmission to Cloudflare, and technical metadata; it is an initial service notice, not legal approval.
- [ ] Verify no secret is present in the browser bundle or Git history.
- [ ] Verify rate-limit behavior under repeated requests.
- [x] Add public-facing privacy notice linked from the web and Android UI (`/privacy.html`).
- [x] Add initial terms of use linked from the web and Android UI (`/terms.html`).
- [ ] Add abuse reporting/contact information before public promotion.


## 6. Public-facing legal pages (initial)

- Privacy notice: `public/privacy.html` (served at `/privacy.html`).
- Terms of use: `public/terms.html` (served at `/terms.html`).
- These pages accurately state that the current product has no account, cross-device synchronization, subscription, or payment flow. They are initial product disclosures and must receive jurisdiction-specific legal review before commercial release.
