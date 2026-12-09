# Cloudflare deployment verification

This repository is configured as a Cloudflare Worker with static assets, not as a standalone Pages-only site.

## Repository configuration

- Worker name: `persiangpt` (must match the Worker name in Cloudflare Dashboard).
- Wrangler config: `wrangler.jsonc`.
- Worker entry point: `worker/index.js`.
- Frontend build output: `dist/`.
- Static asset binding: `ASSETS`.
- API requests routed through the Worker: `/api/*`.
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy` (or `npm run deploy`).
- Preview command: `npx wrangler preview` (requires Wrangler 4.135.0 or newer).

Vite copies files from `public/` into `dist/`, so `public/privacy.html` and `public/terms.html` should be emitted as `dist/privacy.html` and `dist/terms.html`.

## Local/CI checks

The repository CI now:
1. Builds the Vite frontend.
2. Verifies that `dist/index.html`, `dist/privacy.html`, and `dist/terms.html` exist and are non-empty.
3. Runs `wrangler deploy --dry-run` to validate the Worker bundle without deploying it.

A successful dry-run is a repository-side validation only. It does not authenticate to Cloudflare, publish a deployment, or prove that account-level settings and bindings are valid.

## Cloudflare Dashboard checks still requiring account access

For Worker `persiangpt`, open **Workers & Pages → persiangpt → Settings → Builds** and verify:

1. The connected GitHub repository is `Afiruzan/PersianGPT`.
2. The repository root directory is the repository root (not `android-app/`).
3. The configured production branch is `main`.
4. The Worker name shown in Cloudflare is exactly `persiangpt`, matching `wrangler.jsonc`.
5. The build command is `npm run build`.
6. The deploy command is `npx wrangler deploy` (or `npm run deploy`).
7. Preview builds are enabled for non-production branches if pull-request previews are desired, with preview command `npx wrangler preview`.
8. The Cloudflare build token is still valid and has the required deployment permissions.
9. The Workers AI binding `AI` and rate-limit binding `RATE_LIMITER` are available in the target environment.

Cloudflare's GitHub check for commit `4ac123fe306ee4c9be7d66d56b6f907f641fa060` reported a failed Worker build but exposed no diagnostic text or annotations in GitHub. The build-specific Cloudflare dashboard page is the authoritative place to read the failure log. Do not treat the failure as diagnosed until that log is inspected.

## Release safety

Do not merge or deploy this branch solely because GitHub Actions passed. Keep the existing production Worker untouched until the Cloudflare build log has been reviewed and the privacy/terms URLs have been verified on the deployed host.
