# PersianGPT on Telegram Serverless

**Status:** implementation scaffold committed; it is not deployed or connected to a Telegram bot yet.

## What this adds

- A Telegram bot message handler in `tgcloud/handlers/message.js`.
- A Telegram Mini App endpoint in `tgcloud/endpoints/chat.js`.
- The existing React interface detects Telegram's WebApp environment and calls the authenticated Serverless endpoint there. Outside Telegram, the existing website continues to call the Cloudflare Worker directly.
- The Mini App front-end is built into the existing Vite `dist/` directory and is configured for Telegram Serverless static hosting.
- The Telegram endpoint relies on Telegram Serverless to validate Mini App init data before it runs. It forwards validated, size-limited chat history to the existing PersianGPT Worker API. No bot token or model API key is placed in browser code.

## What the bot does

- `/start` and `/help` explain how to open the Mini App.
- Text messages sent directly to the bot are answered by the existing PersianGPT Worker.
- Direct bot chat is currently stateless: each text message is sent as a single-turn request. The Mini App keeps up to 30 conversations locally on that Telegram client, like the website's local history. There is no cross-device sync.

## Deploying Telegram Serverless

The repository includes a manual GitHub Actions deployment workflow. The bot owner must authorize the deployment once by adding the Telegram Serverless CLI access token as a repository secret:

1. In BotFather, open your bot → **Serverless** → **CLI Access** → **Access token**. This is separate from the Bot API token. Never paste either token into a chat, issue, source file, or commit.
2. Open the GitHub repository **Settings → Secrets and variables → Actions → New repository secret**.
3. Set the secret name to exactly `TGCLOUD_TOKEN` and paste the CLI access token into the secret value field. Save it. GitHub Actions exposes it only to the deployment job; the workflow does not print it or write it into the repository.
4. Merge this pull request into `main` after reviewing it. The deployment workflow is available from the default branch.
5. In GitHub, open **Actions → Deploy PersianGPT Telegram Mini App → Run workflow** and run it on `main`. The workflow builds the Vite front end and runs `tgcloud push` using the secret.
6. On a successful deployment, inspect the workflow log for the Mini App URL in the form `https://app<app_id>.tgcloud.ai/`. Use that exact URL in BotFather when it asks for the Mini App URL / Main Mini App. Do not guess or substitute the Cloudflare Worker URL.
7. Test `/start`, direct bot messages, and **Open App** from a real Telegram account.

The deployment workflow is manual and restricted to `main`; it does not deploy on every push. The CLI token is supplied through the `TGCLOUD_TOKEN` environment variable and is not stored in `.tgcloud/` or the repository.

## Limits and privacy

- The Mini App endpoint accepts only verified Telegram Mini App calls; Telegram Serverless validates init data before invoking the endpoint.
- Requests are capped at 20 messages, 6,000 characters per message, and 20,000 characters total, matching the existing Worker contract.
- The endpoint forwards prompts to the existing Cloudflare Worker and its configured Workers AI model. Telegram Serverless hosts the bot code and Mini App front end; it does not provide free AI inference.
- The existing Worker rate limiter still applies. Because Telegram Serverless requests may share egress IPs, aggregate rate limiting could affect multiple Telegram users; this needs real deployment testing and potentially a dedicated authenticated Telegram-to-Worker service credential before public launch.
- Chat history is local to the Mini App client. The Serverless project does not persist conversation text in its database.
- No login, subscriptions, payments, paid quotas, or user account system is enabled.
- Cloudflare Worker availability and model usage limits still apply.
