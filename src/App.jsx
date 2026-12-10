import { useEffect, useState } from "react";

const HISTORY_KEY = "persiangpt.chat-history.v1";
const MAX_SAVED_CONVERSATIONS = 30;

function readSavedConversations() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item) => item && typeof item.id === "string" && Array.isArray(item.messages))
      .slice(0, MAX_SAVED_CONVERSATIONS);
  } catch {
    return [];
  }
}

function conversationTitle(messages) {
  const firstUserMessage = messages.find((message) => message?.role === "user" && typeof message.content === "string");
  if (!firstUserMessage) return "گفت‌وگوی جدید";
  const title = firstUserMessage.content.trim().replace(/\\s+/g, " ");
  return title.length > 36 ? `${title.slice(0, 36)}…` : title || "گفت‌وگوی جدید";
}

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
  const [history, setHistory] = useState(readSavedConversations);
  const [activeConversationId, setActiveConversationId] = useState(() => readSavedConversations()[0]?.id || null);
  const [messages, setMessages] = useState(() => readSavedConversations()[0]?.messages || []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const telegramWebApp = typeof window !== "undefined" ? window.Telegram?.WebApp : null;
  const telegramUser = telegramWebApp?.initDataUnsafe?.user;

  useEffect(() => {
    if (!telegramWebApp) return;
    telegramWebApp.ready();
    telegramWebApp.expand();
    try { telegramWebApp.setHeaderColor("#101114"); } catch { /* older Telegram clients */ }
  }, [telegramWebApp]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_SAVED_CONVERSATIONS)));
    } catch {
      setError("فضای ذخیره‌سازی مرورگر در دسترس نیست؛ گفت‌وگوها ممکن است پس از بستن صفحه باقی نمانند.");
    }
  }, [history]);

  useEffect(() => {
    if (!activeConversationId || messages.length === 0) return;
    setHistory((current) => {
      const updatedConversation = {
        id: activeConversationId,
        title: conversationTitle(messages),
        updatedAt: Date.now(),
        messages: messages.slice(-40)
      };
      const withoutCurrent = current.filter((item) => item.id !== activeConversationId);
      return [updatedConversation, ...withoutCurrent].slice(0, MAX_SAVED_CONVERSATIONS);
    });
  }, [messages, activeConversationId]);


  async function submitMessage(event) {
    event.preventDefault();
    const content = prompt.trim();
    if (!content || busy) return;

    const conversationId = activeConversationId || `c-${Date.now()}`;
    const userMessage = { id: `u-${Date.now()}`, role: "user", content };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMessage = { id: assistantId, role: "assistant", content: "" };
    const nextMessages = [...messages, userMessage].slice(-20);

    setActiveConversationId(conversationId);
    setMessages([...nextMessages, assistantMessage]);
    setPrompt("");
    setError("");
    setBusy(true);

    try {
      const requestMessages = nextMessages.map(({ role, content: text }) => ({ role, content: text }));
      const telegramServerless = window.Telegram?.WebApp?.Serverless;
      let payload;

      if (typeof telegramServerless?.call === "function") {
        payload = await new Promise((resolve, reject) => {
          telegramServerless.call("chat", { messages: requestMessages }, (callError, result) => {
            if (callError) reject(callError);
            else resolve(result);
          });
        });
      } else {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: requestMessages })
        });

        if (!response.ok) {
          let detail = "ارسال پیام ناموفق بود. لطفاً دوباره تلاش کنید.";
          try {
            const errorPayload = await response.json();
            if (errorPayload?.error) detail = errorPayload.error;
          } catch { /* use safe default */ }
          throw new Error(detail);
        }
        payload = await response.json();
      }
      const answer = typeof payload?.answer === "string" ? payload.answer.trim() : "";
      if (!answer) {
        throw new Error(payload?.error || "مدل پاسخ متنی قابل‌استفاده‌ای برنگرداند.");
      }
      setMessages((current) => current.map((message) =>
        message.id === assistantId ? { ...message, content: answer } : message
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
    setActiveConversationId(null);
    setMessages([]);
    setPrompt("");
    setError("");
    setMenuOpen(false);
  }

  function openConversation(conversation) {
    if (busy) return;
    setActiveConversationId(conversation.id);
    setMessages(conversation.messages);
    setPrompt("");
    setError("");
    setMenuOpen(false);
  }

  function deleteConversation(event, conversationId) {
    event.stopPropagation();
    if (busy) return;
    setHistory((current) => current.filter((item) => item.id !== conversationId));
    if (activeConversationId === conversationId) {
      setActiveConversationId(null);
      setMessages([]);
    }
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
          <div className={`sidebar-link ${messages.length ? "active" : ""}`}><span>◷</span> گفت‌وگوی فعلی</div>
          <div className="history-heading"><span>گفت‌وگوهای اخیر</span><span>{history.length}</span></div>
          <div className="history-list">
            {history.length === 0 ? (
              <div className="history-empty">هنوز گفت‌وگویی ذخیره نشده است.</div>
            ) : history.map((conversation) => (
              <div className={`history-item ${activeConversationId === conversation.id ? "selected" : ""}`} key={conversation.id}>
                <button className="history-open" onClick={() => openConversation(conversation)} title={conversation.title}>
                  <span className="history-icon">▤</span>
                  <span>{conversation.title}</span>
                </button>
                <button className="history-delete" onClick={(event) => deleteConversation(event, conversation.id)} aria-label="حذف گفتگو" title="حذف گفتگو">×</button>
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">م</div>
          <div className="profile-copy">
            <strong>{telegramUser?.first_name || "مهمان"}</strong>
            <span>{telegramUser ? "حساب تلگرام" : "ذخیره‌شده در همین دستگاه"}</span>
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
          <span><i /> تاریخچه فقط در همین دستگاه ذخیره می‌شود</span>
          <span className="legal-links"><a href="/privacy.html">حریم خصوصی</a><a href="/terms.html">شرایط استفاده</a></span>
        </footer>
      </main>
    </div>
  );
}
