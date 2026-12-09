# PersianGPT — Browser-only deployment checklist

This guide is written for the project owner. No terminal, local installation, or code editing is required.

## One-time setup

1. Open [Cloudflare](https://dash.cloudflare.com/) and sign in or create a free account.
2. Open **Workers & Pages**.
3. Choose **Create application** and then **Workers** / **Connect to Git** (the exact labels may vary).
4. Authorize the Cloudflare Workers & Pages GitHub App for the GitHub account that owns `Afiruzan/PersianGPT`. Grant access to this repository only if the interface offers repository selection.
5. Select repository `Afiruzan/PersianGPT` and production branch `main`.
6. Set the Worker name to exactly `persiangpt`.
7. Set the build command to `npm run build`.
8. Set the deploy command to `npx wrangler deploy`.
9. Save and deploy.

The repository already contains `wrangler.jsonc`; it defines the static asset directory, Workers AI binding, and rate limiter. Do not paste an API key into the website or repository.

## After deployment

- Wait for the first build to finish.
- Open the `workers.dev` URL shown by Cloudflare.
- Send one Persian message and one English message.
- Confirm that each receives a genuine model response.
- If the build or request fails, capture the displayed error and the Cloudflare build log for diagnosis.

## Cost and quota

Workers AI's Free allocation is 10,000 Neurons per day. It is not unlimited, and public visitors share the account allocation. Requests may stop working when the daily allocation is exhausted. The configured model is currently listed as available on the Workers Free plan, but provider terms and availability can change.

## Important status distinction

Committing the code does not deploy the site. The service should only be described as publicly live after Cloudflare shows a successful deployment and real chat requests succeed.
