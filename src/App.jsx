import { useState } from "react";

const suggestions = [
  { icon: "✦", title: "یادگیری و آموزش", detail: "یک موضوع پیچیده را ساده و مرحله‌به‌مرحله توضیح بده" },
  { icon: "⌘", title: "برنامه‌نویسی", detail: "در طراحی و رفع اشکال کد به من کمک کن" },
  { icon: "◈", title: "نوشتن و خلاقیت", detail: "برای یک ایده، متن حرفه‌ای و منسجم بنویس" },
  { icon: "⌕", title: "تحقیق و تحلیل", detail: "یک مسئله را بررسی و نکات مهمش را جمع‌بندی کن" }
];

function extractText(payload) {
  if (payload?.choices?.[0]?.delta?.content) return payload.choices[0].delta.content;
  if (payload?.choices?.[0]?.message?.content) return payload.choices[0].message.content;
  if (typeof payload?.response === "string") return payload.response;
  if (typeof payload?.output_text === "string") return payload.output_text;
  return "";
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function readEventStream(response, assistantId) {
    if (!response.body) throw new Error("پاسخ جریانی از سرور دریافت نشد.");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    function append(text) {
      if (!text) return;
      setMessages((current) => current.map((message) =>
        message.id === assistantId ? { ...message, content: message.content + text } : message
      ));
    }

    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          append(extractText(JSON.parse(data)));
        } catch {
          // Ignore non-JSON keepalive or provider metadata events.
        }
      }
      if (done) break;
    }

    const finalLine = buffer.trim();
    if (finalLine.startsWith("data:")) {
      const data = finalLine.slice(5).trim();
      if (data && data !== "[DONE]") {
        try { append(extractText(JSON.parse(data))); } catch { /* ignore final metadata */ }
      }
    }
  }

  async function submitMessage(event) {
    event.preventDefault();
    const content = prompt.trim();
    if (!content || busy) return;

    const userMessage = { id: `u-${Date.now()}`, role: "user", content };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMessage = { id: assistantId, role: "assistant", content: "" };
    const nextMessages = [...messages, userMessage].slice(-20);

    setMessages([...nextMessages, assistantMessage]);
    setPrompt("");
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content: text }) => ({ role, content: text }))
        })
      });

      if (!response.ok) {
        let detail = "ارسال پیام ناموفق بود. لطفاً دوباره تلاش کنید.";
        try {
          const payload = await response.json();
          if (payload?.error) detail = payload.error;
        } catch { /* use safe default */ }
        throw new Error(detail);
      }

      await readEventStream(response, assistantId);
      setMessages((current) => current.map((message) =>
        message.id === assistantId && !message.content
          ? { ...message, content: "پاسخی دریافت نشد. لطفاً دوباره تلاش کنید." }
          : message
      ));
    } catch (err) {
      setMessages((current) => current.filter((message) => message.id !== assistantId));
      setError(err instanceof Error ? err.message : "خطای نامشخصی رخ داد.");
    } finally {
      setBusy(false);
    }
  }

  function startNewChat() {
    if (busy) return;
    setMessages([]);
    setPrompt("");
    setError("");
    setMenuOpen(false);
  }

  function chooseSuggestion(detail) {
    setPrompt(detail);
    setError("");
    document.querySelector("#message-input")?.focus();
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">P</div>
          <span className="brand-name">PersianGPT</span>
          <button className="icon-button close-sidebar" aria-label="بستن منو" onClick={() => setMenuOpen(false)}>×</button>
        </div>

        <button className="new-chat" onClick={startNewChat} disabled={busy}>
          <span className="new-chat-icon">＋</span>
          <span>گفت‌وگوی جدید</span>
          <span className="shortcut">⌘ K</span>
        </button>

        <div className="sidebar-section">
          <div className="section-label">فضای کاری</div>
          <div className="sidebar-link active"><span>◷</span> گفت‌وگوی فعلی</div>
          <div className="sidebar-link muted"><span>▤</span> تاریخچه گفتگوها</div>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">م</div>
          <div className="profile-copy">
            <strong>مهمان</strong>
            <span>گفت‌وگو در همین نشست</span>
          </div>
          <span className="more-icon">···</span>
        </div>
      </aside>

      {menuOpen && <button className="backdrop" aria-label="بستن منو" onClick={() => setMenuOpen(false)} />}

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-start">
            <button className="icon-button menu-button" aria-label="باز کردن منو" onClick={() => setMenuOpen(true)}>☰</button>
            <span className="mobile-brand">PersianGPT</span>
            <span className="model-label">دستیار هوشمند <span className="chevron">⌄</span></span>
          </div>
          <div className="topbar-end">
            <span className="status-pill"><span className={`status-dot ${busy ? "working" : ""}`} /> {busy ? "در حال پاسخ‌گویی" : "نسخه آزمایشی"}</span>
            <span className="language-button">FA</span>
          </div>
        </header>

        <section className={`conversation ${messages.length ? "conversation-active" : ""}`}>
          {messages.length === 0 ? (
            <>
              <div className="welcome-block">
                <div className="welcome-symbol"><span>✳</span></div>
                <div className="eyebrow">یک فضای تازه برای فکر کردن</div>
                <h1>امروز چه چیزی<br className="mobile-break" /> در ذهن شماست؟</h1>
                <p className="welcome-description">سؤال بپرسید، ایده‌پردازی کنید و چیزهای تازه یاد بگیرید.</p>
              </div>

              <div className="suggestion-grid">
                {suggestions.map((item) => (
                  <button className="suggestion-card" key={item.title} onClick={() => chooseSuggestion(item.detail)}>
                    <span className="suggestion-icon">{item.icon}</span>
                    <span className="suggestion-title">{item.title}</span>
                    <span className="suggestion-detail">{item.detail}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="message-list" aria-live="polite">
              {messages.map((message) => (
                <article className={`message-row ${message.role}`} key={message.id}>
                  <div className="message-avatar">{message.role === "user" ? "شما" : "P"}</div>
                  <div className="message-body">
                    <div className="message-author">{message.role === "user" ? "شما" : "PersianGPT"}</div>
                    <div className="message-content">{message.content || (busy && message.role === "assistant" ? <span className="typing-indicator">در حال نوشتن پاسخ…</span> : "")}</div>
                  </div>
                </article>
              ))}
              <div id="conversation-end" />
            </div>
          )}

          <div className="composer-wrap">
            {error && <div className="notice" role="alert"><span>ⓘ</span>{error}</div>}
            <form className="composer" onSubmit={submitMessage}>
              <textarea
                id="message-input"
                value={prompt}
                onChange={(event) => { setPrompt(event.target.value); setError(""); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="پیام خود را اینجا بنویسید..."
                rows={2}
                aria-label="متن پیام"
                disabled={busy}
              />
              <div className="composer-tools">
                <div className="composer-hint"><span>＋</span><span>Enter برای ارسال · Shift + Enter برای خط جدید</span></div>
                <button className="send-button" type="submit" disabled={!prompt.trim() || busy} aria-label="ارسال پیام">{busy ? "…" : "↑"}</button>
              </div>
            </form>
            <p className="disclaimer">پاسخ‌ها ممکن است اشتباه باشند؛ اطلاعات مهم را بررسی کنید.</p>
          </div>
        </section>

        <footer className="page-footer">
          <span>پیام‌ها برای تولید پاسخ به سرویس هوش مصنوعی ارسال می‌شوند.</span>
          <span><i /> تاریخچه گفتگو روی سرور ذخیره نمی‌شود</span>
        </footer>
      </main>
    </div>
  );
}
