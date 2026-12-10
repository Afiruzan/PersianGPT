const MODEL_ID = "@cf/zai-org/glm-4.7-flash";
const SYSTEM_PROMPT = [
  "You are PersianGPT, a helpful, accurate, and thoughtful bilingual assistant.",
  "Reply in Persian when the user writes Persian; reply in English when the user writes English.",
  "For Persian, use natural contemporary Persian and keep the answer right-to-left friendly.",
  "Be honest about uncertainty. Never invent sources, facts, actions, or capabilities.",
  "Use clear structure and concise explanations unless the user asks for detail."
].join(" ");

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 6000;
const MAX_TOTAL_CHARS = 20000;
const TELEGRAM_WEB_APP_URL = "https://persiangpt.ca-ce15.workers.dev/";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

function validMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_MESSAGES) {
    return { error: "تعداد پیام‌ها معتبر نیست." };
  }
  const normalized = [];
  let totalChars = 0;
  for (const item of messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      return { error: "ساختار یکی از پیام‌ها معتبر نیست." };
    }
    const content = item.content.trim();
    if (!content || content.length > MAX_MESSAGE_CHARS) {
      return { error: "طول یکی از پیام‌ها خارج از محدوده مجاز است." };
    }
    totalChars += content.length;
    normalized.push({ role: item.role, content });
  }
  if (totalChars > MAX_TOTAL_CHARS || normalized[normalized.length - 1].role !== "user") {
    return { error: "درخواست بیش از حد طولانی است یا پیام پایانی کاربر نیست." };
  }
  return { messages: normalized };
}

async function generateAnswer(messages, env, rateLimitKey) {
  if (!env.AI) {
    return { error: "اتصال مدل هوش مصنوعی هنوز در این محیط فعال نشده است.", status: 503 };
  }
  if (env.RATE_LIMITER) {
    const { success } = await env.RATE_LIMITER.limit({ key: rateLimitKey });
    if (!success) {
      return { error: "تعداد درخواست‌ها زیاد است. لطفاً یک دقیقه دیگر دوباره تلاش کنید.", status: 429 };
    }
  }
  try {
    const result = await env.AI.run(MODEL_ID, {
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      stream: false,
      max_tokens: 1200,
      temperature: 0.6
    });
    const answer =
      (typeof result?.response === "string" && result.response) ||
      (typeof result?.choices?.[0]?.message?.content === "string" && result.choices[0].message.content) ||
      (typeof result?.output_text === "string" && result.output_text) ||
      "";
    if (!answer.trim()) {
      console.error("Workers AI returned an empty or unrecognized response");
      return { error: "مدل پاسخ متنی قابل‌استفاده‌ای برنگرداند. لطفاً دوباره تلاش کنید.", status: 502 };
    }
    return { answer: answer.trim() };
  } catch (error) {
    console.error("Workers AI request failed", error?.name || "unknown");
    return {
      error: "سرویس هوش مصنوعی فعلاً پاسخ‌گو نیست؛ ممکن است سهمیه رایگان یا ظرفیت مدل در دسترس نباشد. کمی بعد دوباره تلاش کنید.",
      status: 503
    };
  }
}

async function telegramApi(env, method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) {
    console.error("Telegram API request failed", method, response.status);
    throw new Error("Telegram API request failed");
  }
  return result.result;
}

async function sendTelegramText(env, chatId, text) {
  // Telegram limits text messages to 4096 characters.
  const chunks = [];
  let remaining = text;
  while (remaining.length > 3900) {
    let splitAt = remaining.lastIndexOf("\n", 3900);
    if (splitAt < 1000) splitAt = 3900;
    chunks.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt).trimStart();
  }
  if (remaining) chunks.push(remaining);
  for (const chunk of chunks) {
    await telegramApi(env, "sendMessage", { chat_id: chatId, text: chunk });
  }
}

async function handleTelegramUpdate(update, env) {
  const message = update?.message;
  const chatId = message?.chat?.id;
  const userId = message?.from?.id;
  const text = typeof message?.text === "string" ? message.text.trim() : "";
  if (!chatId || !userId) return;

  if (text === "/start" || text.startsWith("/start ")) {
    await sendTelegramText(
      env,
      chatId,
      "سلام! به PersianGPT خوش آمدید.\n\nپیام خود را همین‌جا بنویسید تا پاسخ بگیرید. برای تجربه کامل‌تر، دکمه PersianGPT را در نوار پایین گفتگو باز کنید."
    );
    return;
  }
  if (text === "/help") {
    await sendTelegramText(env, chatId, "پیام متنی خود را ارسال کنید تا PersianGPT پاسخ دهد. برای شروع دوباره /start را بفرستید.");
    return;
  }
  if (!text || text.startsWith("/")) {
    await sendTelegramText(env, chatId, "فعلاً فقط پیام متنی پشتیبانی می‌شود. برای راهنما /help را بفرستید.");
    return;
  }
  if (text.length > MAX_MESSAGE_CHARS) {
    await sendTelegramText(env, chatId, "پیام شما بیش از ۶۰۰۰ نویسه است. لطفاً آن را کوتاه‌تر کنید.");
    return;
  }

  const result = await generateAnswer([{ role: "user", content: text }], env, `telegram-user:${userId}`);
  await sendTelegramText(env, chatId, result.answer || result.error || "پاسخ‌گویی موقتاً ممکن نیست.");
}

function setupPage() {
  return new Response(`<!doctype html>
<html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>راه‌اندازی ربات PersianGPT</title>
<style>body{font-family:system-ui,sans-serif;background:#101114;color:#f5f5f5;max-width:560px;margin:10vh auto;padding:24px;line-height:1.9}main{background:#1b1d22;padding:24px;border-radius:18px}input,button{box-sizing:border-box;width:100%;padding:14px;border-radius:10px;margin-top:12px;font:inherit}input{background:#101114;color:white;border:1px solid #555}button{background:#d7c6a1;border:0;font-weight:700}#status{white-space:pre-wrap}</style>
<main><h2>راه‌اندازی ربات PersianGPT</h2><p>این صفحه فقط برای مدیر ربات است. رمز راه‌اندازی را که در تنظیمات Cloudflare ذخیره کرده‌اید وارد کنید. این رمز را در گفتگو یا GitHub قرار ندهید.</p>
<form id="setup"><input id="key" type="password" autocomplete="off" placeholder="رمز راه‌اندازی" required><button>اتصال ربات تلگرام</button></form><p id="status" role="status"></p></main>
<script>
document.getElementById("setup").addEventListener("submit",async e=>{e.preventDefault();const s=document.getElementById("status");const b=e.target.querySelector("button");b.disabled=true;s.textContent="در حال اتصال…";try{const r=await fetch("/telegram/setup",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({key:document.getElementById("key").value})});const d=await r.json();if(!r.ok)throw new Error(d.error||"راه‌اندازی ناموفق بود");s.textContent="اتصال با موفقیت انجام شد.\\nWebhook و دکمه Mini App تنظیم شدند. اکنون به تلگرام برگردید و /start را بفرستید.";document.getElementById("key").value="";}catch(err){s.textContent=err.message;}finally{b.disabled=false;}});
</script></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" } });
}

async function setupTelegram(request, env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET || !env.TELEGRAM_SETUP_SECRET) {
    return json({ error: "تنظیمات محرمانه تلگرام در Cloudflare کامل نشده است." }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (typeof body?.key !== "string" || body.key.length < 24 || body.key !== env.TELEGRAM_SETUP_SECRET) {
    return json({ error: "رمز راه‌اندازی صحیح نیست." }, 403);
  }
  const origin = new URL(request.url).origin;
  try {
    await telegramApi(env, "setWebhook", {
      url: `${origin}/telegram/webhook`,
      secret_token: env.TELEGRAM_WEBHOOK_SECRET,
      allowed_updates: ["message"],
      drop_pending_updates: false
    });
    await telegramApi(env, "setChatMenuButton", {
      menu_button: {
        type: "web_app",
        text: "PersianGPT",
        web_app: { url: TELEGRAM_WEB_APP_URL }
      }
    });
    await telegramApi(env, "setMyCommands", {
      commands: [
        { command: "start", description: "شروع گفتگو با PersianGPT" },
        { command: "help", description: "راهنمای استفاده" }
      ]
    });
    return json({ ok: true });
  } catch {
    return json({ error: "تلگرام تنظیمات را نپذیرفت. توکن ربات و تنظیمات را بررسی کنید." }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/telegram/setup" && request.method === "GET") return setupPage();
    if (url.pathname === "/telegram/setup" && request.method === "POST") return setupTelegram(request, env);

    if (url.pathname === "/telegram/webhook") {
      if (request.method !== "POST") return json({ error: "متد درخواست پشتیبانی نمی‌شود." }, 405);
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET ||
          request.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET) {
        return json({ error: "دسترسی غیرمجاز است." }, 403);
      }
      let update;
      try {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > 32_000) return json({ error: "درخواست بیش از حد بزرگ است." }, 413);
        update = JSON.parse(raw);
      } catch {
        return json({ error: "قالب درخواست معتبر نیست." }, 400);
      }
      try {
        await handleTelegramUpdate(update, env);
        return json({ ok: true });
      } catch {
        // Acknowledge provider errors to avoid an unbounded Telegram retry loop.
        return json({ ok: true, warning: "message delivery failed" });
      }
    }

    if (url.pathname !== "/api/chat") {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not found", { status: 404 });
    }
    if (request.method !== "POST") return json({ error: "متد درخواست پشتیبانی نمی‌شود." }, 405);

    let raw;
    try { raw = await request.text(); } catch { return json({ error: "خواندن پیام ناموفق بود." }, 400); }
    if (new TextEncoder().encode(raw).byteLength > 32_000) return json({ error: "حجم پیام‌ها بیش از حد مجاز است." }, 413);

    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "قالب درخواست معتبر نیست." }, 400); }
    const checked = validMessages(body?.messages);
    if (checked.error) return json({ error: checked.error }, 400);

    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const result = await generateAnswer(checked.messages, env, `web-ip:${ip}`);
    return result.answer ? json({ answer: result.answer }) : json({ error: result.error }, result.status || 500);
  }
};
