# PersianGPT Telegram Bot API deployment

**Status:** Source implementation is committed on the feature branch. It is not live until the Cloudflare Worker is deployed, the three Worker secrets are configured, and the setup page reports success.

## Architecture

- Telegram sends bot updates to `POST /telegram/webhook` on the existing Cloudflare Worker.
- The Worker checks Telegram's `X-Telegram-Bot-Api-Secret-Token` header before processing an update.
- Text messages are sent to the same Workers AI model used by the web app.
- Telegram users are rate-limited by Telegram user ID, rather than the shared Telegram server egress IP.
- The existing React Mini App is served by the same Worker at the existing PersianGPT URL. The setup flow also configures the bot's menu button to open it.
- No Bot API token or setup secret is placed in browser assets or Git.

## Required Cloudflare Worker secrets

After this branch is merged and deployed, open the Cloudflare dashboard:

**Workers & Pages → persiangpt → Settings → Variables and Secrets → Add**

Create these three secrets (not plain-text variables):

| Secret name | Value |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Bot API token from the BotFather **API Token** button |
| `TELEGRAM_WEBHOOK_SECRET` | A new random string, 32–64 characters, using letters and numbers |
| `TELEGRAM_SETUP_SECRET` | A different new random string, at least 32 characters |

Do not send either secret to ChatGPT, put them in GitHub, or commit them. The Bot API token is different from the Telegram Serverless CLI token.

## One-time setup

1. Deploy the Worker with the three secrets configured.
2. Open `https://persiangpt.ca-ce15.workers.dev/telegram/setup` in a browser.
3. Enter the `TELEGRAM_SETUP_SECRET` into the form and submit.
4. A success message means Telegram's webhook, bot commands, and Mini App menu button were configured.
5. Open `@PersianGPTAI_Bot` in Telegram, send `/start`, then send a text message. Open the PersianGPT menu button to test the Mini App.

The setup page sends the setup secret directly to the Worker over HTTPS. It is not stored by the page. The setup endpoint requires a matching secret and does not return the Bot API token.

## Supported behavior and limitations

- `/start` and `/help` commands.
- Direct text messages receive a single-turn AI answer. The bot does not yet retain multi-message context in direct chat.
- The Mini App retains its existing device-local conversation history and uses `/api/chat`.
- Telegram message text is split into safe chunks below Telegram's message-length limit.
- Images, voice notes, documents, group conversations, user accounts, subscriptions, and payments are not implemented in this integration.
- Cloudflare Workers AI quotas and availability still apply. The free allocation is not unlimited.
- The Worker returns an acknowledgement after a Telegram delivery failure to avoid repeated webhook deliveries; delivery monitoring and a durable queue are not implemented.

## Rollback

The website and Android app do not depend on the Telegram webhook. If Telegram integration is disabled, remove the webhook with BotFather or Telegram's `deleteWebhook` API and remove the three Worker secrets. The existing `/api/chat` and static website routes remain independent.
