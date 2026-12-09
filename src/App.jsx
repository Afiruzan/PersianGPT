import { useState } from "react";

const suggestions = [
  { icon: "✦", title: "یادگیری و آموزش", detail: "یک موضوع پیچیده را ساده و مرحله‌به‌مرحله توضیح بده" },
  { icon: "⌘", title: "برنامه‌نویسی", detail: "در طراحی و رفع اشکال کد به من کمک کن" },
  { icon: "◈", title: "نوشتن و خلاقیت", detail: "برای یک ایده، متن حرفه‌ای و منسجم بنویس" },
  { icon: "⌕", title: "تحقیق و تحلیل", detail: "یک مسئله را بررسی و نکات مهمش را جمع‌بندی کن" }
];

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  function submitMessage(event) {
    event.preventDefault();
    if (!prompt.trim()) return;
    setNotice("رابط کاربری آماده است، اما سرویس مدل هوش مصنوعی هنوز متصل نشده است. پیام شما به هیچ مدل یا سرویس خارجی ارسال نشد.");
  }

  function chooseSuggestion(detail) {
    setPrompt(detail);
    setNotice("");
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

        <button className="new-chat" onClick={() => { setPrompt(""); setNotice(""); }}>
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
            <span>بدون نیاز به حساب کاربری</span>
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
            <span className="status-pill"><span className="status-dot" /> نسخه اولیه</span>
            <button className="language-button" type="button" aria-label="زبان فارسی">FA <span>⌄</span></button>
          </div>
        </header>

        <section className="conversation">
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

          <div className="composer-wrap">
            {notice && <div className="notice" role="status"><span>ⓘ</span>{notice}</div>}
            <form className="composer" onSubmit={submitMessage}>
              <textarea
                id="message-input"
                value={prompt}
                onChange={(event) => { setPrompt(event.target.value); setNotice(""); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="پیام خود را اینجا بنویسید..."
                rows={2}
                aria-label="متن پیام"
              />
              <div className="composer-tools">
                <div className="composer-hint"><span>＋</span><span>ارسال پیام پس از اتصال مدل فعال می‌شود</span></div>
                <button className="send-button" type="submit" disabled={!prompt.trim()} aria-label="ارسال پیام">↑</button>
              </div>
            </form>
            <p className="disclaimer">PersianGPT ممکن است اشتباه کند. اطلاعات مهم را بررسی کنید.</p>
          </div>
        </section>

        <footer className="page-footer">
          <span>ساخته‌شده برای گفت‌وگو، یادگیری و کشف ایده‌ها</span>
          <span><i /> فارسی، ساده و در دسترس</span>
        </footer>
      </main>
    </div>
  );
}
