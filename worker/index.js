const MODEL_ID = "@cf/zai-org/glm-4.7-flash";
const SYSTEM_PROMPT = [
  "You are PersianGPT, a helpful, accurate, and thoughtful bilingual assistant.",
  "Reply in Persian when the user writes Persian; reply in English when the user writes English.",
  "For Persian, use natural contemporary Persian and keep the answer right-to-left friendly.",
  "Be honest about uncertainty. Never invent sources, facts, actions, or capabilities.",
  "Use clear structure and concise explanations unless the user asks for detail."
].join(" ");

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return new Response("Not found", { status: 404 });
    }

    if (request.method !== "POST") {
      return json({ error: "متد درخواست پشتیبانی نمی‌شود." }, 405);
    }

    if (!env.AI) {
      return json({ error: "اتصال مدل هوش مصنوعی هنوز در این محیط فعال نشده است." }, 503);
    }

    // The app is currently anonymous, so use the connecting IP as a practical
    // abuse-control key. Cloudflare's built-in limiter is approximate and
    // operates independently in each Cloudflare location.
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return json({ error: "تعداد درخواست‌ها زیاد است. لطفاً یک دقیقه دیگر دوباره تلاش کنید." }, 429);
      }
    }

    let raw;
    try {
      raw = await request.text();
    } catch {
      return json({ error: "خواندن پیام ناموفق بود." }, 400);
    }

    if (new TextEncoder().encode(raw).byteLength > 32_000) {
      return json({ error: "حجم پیام‌ها بیش از حد مجاز است." }, 413);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "قالب درخواست معتبر نیست." }, 400);
    }

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 20) {
      return json({ error: "تعداد پیام‌ها معتبر نیست." }, 400);
    }

    const messages = [];
    let totalChars = 0;
    for (const item of body.messages) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
        return json({ error: "ساختار یکی از پیام‌ها معتبر نیست." }, 400);
      }
      const content = item.content.trim();
      if (!content || content.length > 6_000) {
        return json({ error: "طول یکی از پیام‌ها خارج از محدوده مجاز است." }, 400);
      }
      totalChars += content.length;
      messages.push({ role: item.role, content });
    }

    if (totalChars > 20_000 || messages[messages.length - 1].role !== "user") {
      return json({ error: "درخواست بیش از حد طولانی است یا پیام پایانی کاربر نیست." }, 400);
    }

    try {
      // Use a non-streaming response first for maximum compatibility while
      // validating the production model connection. The API returns one
      // normalized JSON payload to the browser.
      const result = await env.AI.run(MODEL_ID, {
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: false,
        max_tokens: 1_200,
        temperature: 0.6
      });

      const answer =
        (typeof result?.response === "string" && result.response) ||
        (typeof result?.choices?.[0]?.message?.content === "string" && result.choices[0].message.content) ||
        (typeof result?.output_text === "string" && result.output_text) ||
        "";

      if (!answer.trim()) {
        console.error("Workers AI returned an empty or unrecognized response");
        return json({ error: "مدل پاسخ متنی قابل‌استفاده‌ای برنگرداند. لطفاً دوباره تلاش کنید." }, 502);
      }

      return json({ answer });
    } catch (error) {
      // Keep provider internals out of the public response.
      console.error("Workers AI request failed", error?.name || "unknown");
      return json({
        error: "سرویس هوش مصنوعی فعلاً پاسخ‌گو نیست؛ ممکن است سهمیه رایگان یا ظرفیت مدل در دسترس نباشد. کمی بعد دوباره تلاش کنید."
      }, 503);
    }
  }
};
