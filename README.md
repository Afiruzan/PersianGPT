# PersianGPT

PersianGPT is a Persian-first, bilingual AI chat web application. The project is being developed with a strict **zero-budget** constraint and a focus on honest capability disclosure, privacy, accessibility, and a simple ChatGPT-style experience.

> **Current status:** Project foundation and product/architecture specifications. A public, working AI service is not deployed yet. No model provider, free quota, or production availability is being represented as guaranteed.

## Product goals

- Natural right-to-left Persian interface, with English support.
- Responsive chat experience for desktop and mobile.
- Streaming AI responses when the selected provider supports it.
- Clear handling of provider limits, unavailable services, and errors.
- No exposed API keys in browser code.
- Transparent privacy and data-retention information.

## Zero-budget operating principles

1. Prefer free tiers and open-source components.
2. Verify account eligibility, geographic availability, quotas, and current terms before selecting an inference provider or hosting platform.
3. Never promise unlimited usage or permanent free hosting/inference.
4. Keep model inference separate from static website hosting.
5. Do not collect or persist conversation content unless the user has been clearly informed and the feature is necessary.

## Repository map

- `docs/PRODUCT_REQUIREMENTS.md` — MVP scope and acceptance criteria.
- `docs/ARCHITECTURE.md` — proposed system design and provider decision gates.
- `docs/PRIVACY_AND_SECURITY.md` — security and privacy requirements.
- `AGENTS.md` — instructions for AI coding agents and contributors.

## Development status

The initial React/Vite interface is now present in `src/`. It provides a responsive Persian RTL chat shell, suggestion cards, a message composer, and an explicit notice that messages are not sent anywhere until a model backend is connected. The current send action is intentionally a prototype notice, not an AI response.

| Area | Status |
|---|---|
| GitHub repository | Created; public |
| Product specification | Drafted |
| Architecture and provider selection | Proposed; requires live verification |
| User interface | Initial React/Vite prototype committed; not yet build-tested |
| Backend / model integration | Not implemented |
| Automated tests | Not implemented |
| Public deployment | Not deployed |

## Contribution

Changes should preserve the zero-budget constraint, avoid hard-coded secrets, and update the documentation when product behavior or data handling changes.
