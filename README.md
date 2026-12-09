# PersianGPT

PersianGPT is a Persian-first, bilingual AI chat web application. The project is being developed with a strict **zero-budget** constraint and a focus on honest capability disclosure, privacy, accessibility, and a simple ChatGPT-style experience.

> **Current status:** The React chat interface and a server-side Cloudflare Worker integration have been committed. The model endpoint is configured for Workers AI, but it is **not live until the repository is connected to a Cloudflare Worker and the Worker is deployed**. No successful live inference or public deployment is claimed yet.

## Product goals

- Natural right-to-left Persian interface, with English support.
- Responsive chat experience for desktop and mobile.
- AI responses through the Cloudflare Worker API.
- Browser-local history for up to 30 recent conversations (not synchronized across devices).
- Clear handling of provider limits, unavailable services, and errors.
- No exposed API keys in browser code.
- Transparent privacy and data-retention information.

## Zero-budget operating principles

1. Prefer free tiers and open-source components.
2. Verify account eligibility, geographic availability, quotas, and current terms before public launch.
3. Never promise unlimited usage or permanent free hosting/inference.
4. Keep model inference server-side.
5. Do not persist conversation content on the server in the MVP.

## Current technology

- React + Vite frontend.
- Cloudflare Worker serves the static frontend and the `/api/chat` endpoint.
- Cloudflare Workers AI model configured: `@cf/zai-org/glm-4.7-flash`.
- Cloudflare Workers AI binding is named `AI`.
- Basic per-IP request throttling is configured (10 requests per 60 seconds; approximate and location-specific).
- GitHub Actions checks that the frontend builds.

The selected model is documented by Cloudflare as a multilingual text-generation model supporting 100+ languages and available on the Workers Free plan. Workers AI free allocation is 10,000 Neurons per day across usage; further use requires a paid Workers plan. See the current official [model page](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/) and [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/).

## Repository map

- `src/` — React user interface.
- `worker/index.js` — server-side chat API.
- `wrangler.jsonc` — Cloudflare Worker, static asset, AI, and rate-limit configuration.
- `docs/PRODUCT_REQUIREMENTS.md` — MVP scope and acceptance criteria.
- `docs/ARCHITECTURE.md` — system design and provider decisions.
- `docs/PRIVACY_AND_SECURITY.md` — security and privacy requirements.
- `AGENTS.md` — instructions for AI coding agents and contributors.

## Deployment setup

The owner must first create/sign in to a Cloudflare account and authorize the Cloudflare Workers & Pages GitHub App to access this repository. Then create a Worker named **persiangpt**, connect this repository, select branch **main**, set the build command to `npm run build`, and keep the deploy command as `npx wrangler deploy`. The repository's `wrangler.jsonc` defines the AI binding and runtime configuration.

Cloudflare's official [Workers Builds guide](https://developers.cloudflare.com/workers/ci-cd/builds/) describes the GitHub connection. After the first successful deployment, check the generated `workers.dev` URL and test a Persian and an English prompt.

## Development status

| Area | Status |
|---|---|
| GitHub repository and project documents | Committed |
| React chat interface | Implemented |
| Browser-local conversation history | Implemented in source; deployment verification pending |
| Server-side chat endpoint | Implemented in source; live binding pending |
| Workers AI model selection | Configured; live inference not verified |
| Rate limiting | Configured in source; live behavior not verified |
| CI build workflow | Added; run result pending |
| Cloudflare account / Worker connection | Owner authorization required |
| Public deployment | Not deployed / not verified |

A UI mockup or a configured endpoint is not proof of a functioning AI service. A functioning public service is accepted only after the actual deployed endpoint returns genuine model responses and the privacy/security checks pass.
