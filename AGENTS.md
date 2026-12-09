# Instructions for AI coding agents

## Project mission
Build PersianGPT: a Persian-first, bilingual AI chat website under a strict zero-budget constraint.

## Current architecture
- React + Vite frontend.
- Cloudflare Worker serves static assets and `POST /api/chat`.
- Workers AI binding: `AI`.
- Configured model: `@cf/zai-org/glm-4.7-flash`.
- Rate limiter: `RATE_LIMITER`, 10 requests per 60 seconds per connecting IP.
- Chat history is held in browser memory only; do not add server-side persistence without explicit approval.

## Non-negotiable rules
- Read `README.md` and the documents in `docs/` before architectural changes.
- Do not claim a feature, test, integration, or deployment works unless it has actually been run and verified.
- Do not invent provider quotas, free-tier terms, geographic availability, or model quality.
- Do not introduce paid services or require a payment method without explicit owner approval.
- Never expose API keys or secrets to browser code or commit them.
- Never use canned responses while presenting the product as a functioning AI service.
- Preserve Persian RTL behavior and English support.
- Keep the MVP small; avoid accounts, billing, uploads, and persistent chat storage unless explicitly approved.

## Implementation expectations
- Keep the model call on the server via `env.AI`.
- Validate roles, request size, message count, and content lengths.
- Bound output size and request frequency.
- Handle provider errors and quota exhaustion clearly.
- Keep provider-specific code behind a small adapter or configuration boundary.
- Add tests for meaningful behavior and report exactly which tests were run.
- Update documentation when architecture, provider, data flow, or deployment changes.
- Treat the built-in rate limiter as approximate, not a strict global quota.

## Reporting
At the end of each task, report:
1. Files changed.
2. Features actually implemented.
3. Commands/tests actually executed and their results.
4. Remaining blockers.
5. Whether the result is a prototype, functioning AI app, or publicly deployed service.
