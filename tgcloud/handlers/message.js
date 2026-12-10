import { api, fetch } from "sdk";

const WORKER_CHAT_URL = "https://persiangpt.ca-ce15.workers.dev/api/chat";

async function sendText(chatId, text) {
  await api.sendMessage({ chat_id: chatId, text });
}

export default async function (message) {
  const chatId = message?.chat?.id;
  const text = typeof message?.text === "string" ? message.text.trim() : "";
  if (!chatId) return;

  if (text === "/start" || text.startsWith("/start ")) {
    await sendText(
      chatId,
      "سلام! به PersianGPT خوش آمدید.\n\nمی‌توانید همین‌جا پیام بفرستید تا پاسخ بگیرید. برای تجربه کامل‌تر و مشاهده تاریخچه گفت‌وگو، گزینه «Open App» را در پروفایل ربات باز کنید."
    );
    return;
  }

  if (text === "/help") {
    await sendText(chatId, "پیام خود را ارسال کنید تا PersianGPT پاسخ دهد. برای تجربه کامل‌تر، Mini App را از پروفایل ربات باز کنید.");
    return;
  }

  if (!text || text.startsWith("/")) {
    await sendText(chatId, "لطفاً یک پیام متنی ارسال کنید. برای راهنما /help را بفرستید.");
    return;
  }

  if (text.length > 6000) {
    await sendText(chatId, "پیام شما بیش از ۶۰۰۰ نویسه است. لطفاً آن را کوتاه‌تر کنید.");
    return;
  }

  try {
    const response = await fetch(WORKER_CHAT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: text }] })
    });
    const payload = await response.json();
    if (!response.ok || typeof payload?.answer !== "string" || !payload.answer.trim()) {
      await sendText(chatId, payload?.error || "سرویس هوش مصنوعی فعلاً پاسخ‌گو نیست. کمی بعد دوباره تلاش کنید.");
      return;
    }
    await sendText(chatId, payload.answer);
  } catch {
    await sendText(chatId, "ارتباط با سرویس هوش مصنوعی برقرار نشد. کمی بعد دوباره تلاش کنید.");
  }
}
