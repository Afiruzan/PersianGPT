# Instructions for AI coding agents

## Project mission
Build PersianGPT: a Persian-first, bilingual, public AI chat website under a strict zero-budget constraint.

## Non-negotiable rules
- Read `README.md` and the documents in `docs/` before making architectural changes.
- Do not claim a feature, test, integration, or deployment works unless it has actually been run and verified.
- Do not invent benchmark results, provider quotas, free-tier terms, or geographic availability.
- Do not introduce paid services or require a payment method without explicit owner approval.
- Never expose API keys or secrets to browser code or commit them.
- Never use canned responses while presenting the product as a functioning AI service.
- Keep Persian RTL behavior and English support intact.
- Keep the MVP small; avoid accounts, billing, uploads, and persistent chat storage unless explicitly approved.

## Implementation expectations
- Prefer accessible semantic HTML and responsive layouts.
- Validate all untrusted input on the server.
- Bound request sizes, output sizes, and request frequency.
- Handle provider errors and quota exhaustion clearly.
- Keep provider-specific code behind an adapter.
- Add tests for meaningful behavior and report exactly which tests were run.
- Update the documentation when architecture, provider, data flow, or deployment changes.

## Reporting
At the end of each task, report:
1. Files changed.
2. Features actually implemented.
3. Commands/tests actually executed and their results.
4. Remaining blockers.
5. Whether the result is a prototype, functioning AI app, or publicly deployed service.
