# PersianGPT — Architecture

**Status:** Source implementation committed; deployment and live inference still require Cloudflare account authorization and verification.

## 1. Design

- The browser renders the React/Vite chat UI.
- The same-origin Cloudflare Worker serves static assets and handles `POST /api/chat`.
- The Worker validates message structure and size, adds a fixed system instruction, applies a basic rate limit, and calls Workers AI through the `env.AI` binding.
- The model response is streamed to the browser as server-sent events.
- Conversation history is held in browser memory only; the MVP does not write chat history to a database.

## 2. Logical architecture

```text
Visitor browser
     |
     | HTTPS, same origin
     v
Cloudflare Worker
     |-- static files (Vite dist/)
     |
     | POST /api/chat
     v
Validation + rate limiter
     |
     | env.AI.run(...)
     v
Workers AI — GLM-4.7-Flash
     |
     | streamed SSE response
     v
React conversation view
```

## 3. Selected model

Model ID: `@cf/zai-org/glm-4.7-flash`

Cloudflare describes this as a multilingual text-generation model optimized for dialogue and instruction following across 100+ languages, with a 131,072-token context window. It is listed among models available on the Workers Free plan. Persian quality still requires practical human evaluation; multilingual marketing claims are not a substitute for Persian benchmarks.

## 4. Runtime configuration

`wrangler.jsonc` defines:
- Worker name: `persiangpt`
- Entry point: `worker/index.js`
- Static asset directory: `dist`
- AI binding: `AI`
- Rate limiting binding: `RATE_LIMITER`, 10 requests per 60 seconds per connecting IP

The rate limiter is approximate and operates independently in each Cloudflare location. It is an abuse-control measure, not a strict global quota or identity system.

## 5. API contract

`POST /api/chat`

Request:
```json
{
  "messages": [
    { "role": "user", "content": "سلام" }
  ]
}
```

Only `user` and `assistant` roles are accepted from the browser. The server inserts its own system prompt. The endpoint limits message count, per-message length, and total request size.

Success: `text/event-stream` from Workers AI.

Errors: JSON with a user-safe Persian error message and an appropriate HTTP status.

## 6. Free-tier constraints

Workers AI has a 10,000-Neuron daily free allocation. It is shared across the account's Workers AI usage and resets daily. Requests fail after the free allocation is exhausted unless the account is upgraded. The free allocation does not mean unlimited inference, and public traffic can consume it.

The Workers Free plan also has request and runtime limits. Before public launch, configure spending/usage controls where available and monitor consumption.

## 7. Deployment

Use Cloudflare Workers Builds:
- Connect GitHub repository `Afiruzan/PersianGPT`.
- Production branch: `main`.
- Worker name must match `persiangpt` in `wrangler.jsonc`.
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy`.

The repository includes a GitHub Actions build workflow for source validation. Cloudflare deployment is a separate workflow and is not claimed complete until its dashboard run succeeds.

## 8. Known gaps before public launch

- Cloudflare account authorization and first deployment.
- Confirm Workers AI binding activation and model access on the actual account.
- Run end-to-end Persian and English tests against the deployed URL.
- Review actual response quality and latency.
- Verify rate limiting and quota behavior.
- Add a public privacy notice and contact/feedback path.
- Consider stronger abuse controls (for example Turnstile and/or a stricter quota mechanism) before promoting the service broadly.
