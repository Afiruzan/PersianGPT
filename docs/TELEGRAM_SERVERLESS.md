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

The repository is prepared for the Telegram Serverless CLI, but the platform account/bot association requires the bot owner:

1. Create a bot with `@BotFather` if one does not already exist. Do not send the bot token in this repository or in a chat message.
2. Open the bot's **Serverless → CLI Access** in BotFather and obtain its CLI access token.
3. On a trusted computer, install Node.js 18+ and run `npx --yes --package=@tgcloud/cli tgcloud login` using the CLI access token. Keep the token local and private.
4. In this repository branch, run `npm install` and `npm run deploy:telegram` (the script downloads the Telegram CLI on demand). This builds `dist/` and deploys the bot modules plus the Mini App static files.
5. The CLI prints the actual Mini App URL in the form `https://app<app_id>.tgcloud.ai/`. Configure it as the bot's **Main Mini App** in BotFather. This enables the Open App entry point in the bot profile.
6. Test `/start`, direct bot messages, and the Mini App from a real Telegram account.

The deployment cannot be completed from GitHub alone: Telegram must authorize a specific bot and issue its CLI access token. Do not commit `.tgcloud/` or any access token.

## Limits and privacy

- The Mini App endpoint accepts only verified Telegram Mini App calls; Telegram Serverless validates init data before invoking the endpoint.
- Requests are capped at 20 messages, 6,000 characters per message, and 20,000 characters total, matching the existing Worker contract.
- The endpoint forwards prompts to the existing Cloudflare Worker and its configured Workers AI model. Telegram Serverless hosts the bot code and Mini App front end; it does not provide free AI inference.
- The existing Worker rate limiter still applies. Because Telegram Serverless requests may share egress IPs, aggregate rate limiting could affect multiple Telegram users; this needs real deployment testing and potentially a dedicated authenticated Telegram-to-Worker service credential before public launch.
- Chat history is local to the Mini App client. The Serverless project does not persist conversation text in its database.
- No login, subscriptions, payments, paid quotas, or user account system is enabled.
- Cloudflare Worker availability and model usage limits still apply.
