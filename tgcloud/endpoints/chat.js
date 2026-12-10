import { fetch, EndpointError } from "sdk";

const WORKER_CHAT_URL = "https://persiangpt.ca-ce15.workers.dev/api/chat";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 6000;
const MAX_TOTAL_CHARS = 20000;

export default async function (input, ctx) {
  // Telegram Serverless validates Mini App initData before this endpoint runs.
  if (!ctx?.initData?.user?.id) {
    throw new EndpointError("برای استفاده از PersianGPT باید از داخل تلگرام وارد شوید.");
  }

  if (!input || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > MAX_MESSAGES) {
    throw new EndpointError("تعداد پیام‌ها معتبر نیست.");
  }

  let totalChars = 0;
  const messages = [];
  for (const item of input.messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      throw new EndpointError("ساختار یکی از پیام‌ها معتبر نیست.");
    }
    const content = item.content.trim();
    if (!content || content.length > MAX_MESSAGE_CHARS) {
      throw new EndpointError("طول یکی از پیام‌ها خارج از محدوده مجاز است.");
    }
    totalChars += content.length;
    messages.push({ role: item.role, content });
  }

  if (totalChars > MAX_TOTAL_CHARS || messages[messages.length - 1].role !== "user") {
    throw new EndpointError("درخواست بیش از حد طولانی است یا پیام پایانی کاربر نیست.");
  }

  let response;
  try {
    response = await fetch(WORKER_CHAT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages })
    });
  } catch {
    throw new EndpointError("ارتباط با سرویس هوش مصنوعی برقرار نشد. کمی بعد دوباره تلاش کنید.");
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new EndpointError("پاسخ سرویس هوش مصنوعی قابل خواندن نیست.");
  }

  if (!response.ok || typeof payload?.answer !== "string" || !payload.answer.trim()) {
    throw new EndpointError(
      typeof payload?.error === "string" ? payload.error : "سرویس هوش مصنوعی فعلاً پاسخ‌گو نیست."
    );
  }

  return { answer: payload.answer };
}
