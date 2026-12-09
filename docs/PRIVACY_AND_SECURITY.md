# PersianGPT — Privacy and Security

**Status:** Engineering requirements and current implementation notes; not legal advice or a complete legal privacy policy.

## 1. Data flow

When a visitor submits a message:
1. The browser sends the recent conversation messages to PersianGPT's `/api/chat` endpoint.
2. The Cloudflare Worker validates the request and forwards the conversation to Cloudflare Workers AI for inference.
3. The generated response is streamed back to the browser.

The MVP does not intentionally save chat history to a PersianGPT database. Up to 30 recent conversations (up to 40 messages each) are stored in the browser's localStorage on the visitor's device. They remain available in that browser until the visitor clears site data or deletes the conversations. They are not synchronized across devices and are not an account-based backup. The request content is still transmitted to Cloudflare infrastructure and Workers AI for inference; do not describe the service as fully offline or as never transmitting user data.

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
- [ ] Explain browser-local history and shared-device risks in the public privacy notice.
- [ ] Verify no secret is present in the browser bundle or Git history.
- [ ] Verify rate-limit behavior under repeated requests.
- [ ] Add a public-facing privacy notice linked from the UI.
- [ ] Add abuse reporting/contact information before public promotion.
