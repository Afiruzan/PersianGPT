import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const HISTORY_KEY = "persiangpt.android.history.v1";
const MAX_CONVERSATIONS = 30;
const MAX_MESSAGES = 40;
const REQUEST_TIMEOUT_MS = 45000;
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  "https://persiangpt.ca-ce15.workers.dev";

const SUGGESTIONS = [
  { icon: "✦", title: "یادگیری و آموزش", prompt: "یک موضوع پیچیده را ساده و مرحله‌به‌مرحله توضیح بده." },
  { icon: "⌘", title: "برنامه‌نویسی", prompt: "در طراحی و رفع اشکال کد به من کمک کن." },
  { icon: "◈", title: "نوشتن و خلاقیت", prompt: "برای یک ایده، متن حرفه‌ای و منسجم بنویس." },
  { icon: "⌕", title: "تحقیق و تحلیل", prompt: "یک مسئله را بررسی و نکات مهمش را جمع‌بندی کن." }
];

function makeId(prefix) {
  return prefix + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function titleFor(messages) {
  const first = messages.find((item) => item.role === "user");
  if (!first) return "گفت‌وگوی جدید";
  const value = first.content.trim().replace(/\s+/g, " ");
  return value.length > 34 ? value.slice(0, 34) + "…" : value || "گفت‌وگوی جدید";
}

function sanitizeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item.id === "string" && Array.isArray(item.messages))
    .map((item) => {
      const safeMessages = item.messages
        .filter((message) =>
          message &&
          typeof message.id === "string" &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string"
        )
        .slice(-MAX_MESSAGES)
        .map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content.slice(0, 6000)
        }));
      return {
        id: item.id,
        title: typeof item.title === "string" ? item.title.slice(0, 80) : titleFor(safeMessages),
        updatedAt: Number.isFinite(item.updatedAt) ? item.updatedAt : 0,
        messages: safeMessages
      };
    })
    .filter((item) => item.messages.length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_CONVERSATIONS);
}

function messagesForRequest(value) {
  const selected = [];
  let totalChars = 0;
  for (const message of value.slice(-20).reverse()) {
    const content = message.content.slice(0, 6000);
    if (totalChars + content.length > 20000) break;
    selected.push({ role: message.role, content });
    totalChars += content.length;
  }
  return selected.reverse();
}

function AppContent() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed = JSON.parse(raw);
        setHistory(sanitizeHistory(parsed));
      })
      .catch(() => setError("خواندن تاریخچه ذخیره‌شده ممکن نشد."))
      .finally(() => setHistoryReady(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_CONVERSATIONS)))
      .catch(() => setError("ذخیره تاریخچه در دستگاه ممکن نشد."));
  }, [history, historyReady]);

  useEffect(() => {
    if (!activeId || messages.length === 0) return;
    const record = {
      id: activeId,
      title: titleFor(messages),
      updatedAt: Date.now(),
      messages: messages.slice(-MAX_MESSAGES)
    };
    setHistory((current) => [record, ...current.filter((item) => item.id !== activeId)].slice(0, MAX_CONVERSATIONS));
  }, [activeId, messages]);

  useEffect(() => {
    if (messages.length) {
      const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      return () => clearTimeout(timer);
    }
  }, [messages, busy]);

  function newChat() {
    if (busy) return;
    setActiveId(null);
    setMessages([]);
    setPrompt("");
    setError("");
    setMenuOpen(false);
    Keyboard.dismiss();
  }

  function openChat(item) {
    if (busy) return;
    setActiveId(item.id);
    setMessages(item.messages || []);
    setPrompt("");
    setError("");
    setMenuOpen(false);
    Keyboard.dismiss();
  }

  function deleteChat(id) {
    if (busy) return;
    setHistory((items) => items.filter((item) => item.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  }

  async function openLegalPage(url) {
    try {
      await Linking.openURL(url);
    } catch {
      setError("باز کردن صفحه موردنظر ممکن نشد. اتصال اینترنت را بررسی کنید.");
    }
  }

  async function sendMessage(textValue = prompt) {
    const content = textValue.trim();
    if (!content || busy) return;

    const conversationId = activeId || makeId("c");
    const userMessage = { id: makeId("u"), role: "user", content };
    const assistantId = makeId("a");
    const next = [...messages, userMessage].slice(-20);

    setActiveId(conversationId);
    setMessages([...next, { id: assistantId, role: "assistant", content: "" }]);
    setPrompt("");
    setError("");
    setBusy(true);
    Keyboard.dismiss();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(API_BASE_URL.replace(/\/$/, "") + "/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", "accept": "application/json" },
        body: JSON.stringify({
          messages: messagesForRequest(next)
        }),
        signal: controller.signal
      });

      let payload = {};
      try { payload = await response.json(); } catch { /* handled below */ }
      if (!response.ok) {
        throw new Error(payload?.error || "ارسال پیام ناموفق بود. لطفاً دوباره تلاش کنید.");
      }

      const answer = typeof payload?.answer === "string" ? payload.answer.trim() : "";
      if (!answer) throw new Error("مدل پاسخ متنی قابل‌استفاده‌ای برنگرداند.");

      setMessages((current) => current.map((item) =>
        item.id === assistantId ? { ...item, content: answer } : item
      ));
    } catch (err) {
      setMessages((current) => current.filter((item) => item.id !== assistantId));
      if (err?.name === "AbortError") {
        setError("پاسخ‌گویی بیش از ۴۵ ثانیه طول کشید. لطفاً اتصال را بررسی و دوباره تلاش کنید.");
      } else {
        setError(err instanceof Error ? err.message : "ارتباط با سرویس هوش مصنوعی برقرار نشد.");
      }
    } finally {
      clearTimeout(timeoutId);
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar barStyle="light-content" backgroundColor="#101114" />
      <View style={styles.root}>
        <View style={styles.header}>
          <Pressable onPress={() => setMenuOpen((value) => !value)} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>{menuOpen ? "×" : "☰"}</Text>
          </Pressable>
          <View style={styles.brandMark}><Text style={styles.brandLetter}>P</Text></View>
          <View style={styles.headerTitle}>
            <Text style={styles.brandName}>PersianGPT</Text>
            <Text style={styles.headerSubtitle}>دستیار هوشمند فارسی</Text>
          </View>
          <View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveText}>{busy ? "در حال پاسخ" : "آنلاین"}</Text></View>
        </View>

        {menuOpen ? (
          <View style={styles.drawer}>
            <Pressable style={styles.newChatButton} onPress={newChat}>
              <Text style={styles.newChatText}>＋  گفت‌وگوی جدید</Text>
            </Pressable>
            <Text style={styles.drawerHeading}>گفت‌وگوهای اخیر ({history.length})</Text>
            <ScrollView style={styles.historyList}>
              {history.length === 0 ? (
                <Text style={styles.emptyHistory}>هنوز گفت‌وگویی ذخیره نشده است.</Text>
              ) : history.map((item) => (
                <View key={item.id} style={[styles.historyRow, activeId === item.id && styles.historyRowActive]}>
                  <Pressable style={styles.historyOpen} onPress={() => openChat(item)}>
                    <Text numberOfLines={1} style={styles.historyTitle}>{item.title || "گفت‌وگوی جدید"}</Text>
                  </Pressable>
                  <Pressable onPress={() => deleteChat(item.id)} hitSlop={8} style={styles.deleteButton}>
                    <Text style={styles.deleteText}>×</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
            <Text style={styles.drawerFoot}>تاریخچه فقط روی همین دستگاه ذخیره می‌شود.</Text>
          </View>
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              style={styles.conversation}
              contentContainerStyle={messages.length ? styles.messageContent : styles.welcomeContent}
              keyboardShouldPersistTaps="handled"
            >
              {messages.length === 0 ? (
                <View style={styles.welcome}>
                  <View style={styles.heroIcon}><Text style={styles.heroStar}>✳</Text></View>
                  <Text style={styles.eyebrow}>یک فضای تازه برای فکر کردن</Text>
                  <Text style={styles.welcomeTitle}>امروز چه چیزی{"\n"}در ذهن شماست؟</Text>
                  <Text style={styles.welcomeDescription}>سؤال بپرسید، ایده‌پردازی کنید و چیزهای تازه یاد بگیرید.</Text>
                  <View style={styles.suggestions}>
                    {SUGGESTIONS.map((item) => (
                      <Pressable key={item.title} style={styles.suggestion} onPress={() => sendMessage(item.prompt)}>
                        <Text style={styles.suggestionIcon}>{item.icon}</Text>
                        <View style={styles.suggestionCopy}>
                          <Text style={styles.suggestionTitle}>{item.title}</Text>
                          <Text style={styles.suggestionDetail}>{item.prompt}</Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : (
                messages.map((item) => (
                  <View key={item.id} style={[styles.messageRow, item.role === "user" ? styles.userMessage : styles.aiMessage]}>
                    <View style={[styles.messageAvatar, item.role === "user" && styles.userAvatar]}>
                      <Text style={styles.avatarText}>{item.role === "user" ? "ش" : "P"}</Text>
                    </View>
                    <View style={styles.messageBubble}>
                      <Text style={styles.messageAuthor}>{item.role === "user" ? "شما" : "PersianGPT"}</Text>
                      <Text selectable style={styles.messageText}>{item.content || (busy ? "در حال نوشتن پاسخ…" : "")}</Text>
                    </View>
                  </View>
                ))
              )}
              {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
              <View style={{ height: 12 }} />
            </ScrollView>

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
              <View style={styles.composerWrap}>
                <TextInput
                  value={prompt}
                  onChangeText={(value) => { setPrompt(value); setError(""); }}
                  placeholder="پیام خود را اینجا بنویسید..."
                  placeholderTextColor="#777985"
                  multiline
                  maxLength={6000}
                  editable={!busy}
                  textAlign="right"
                  textAlignVertical="top"
                  style={styles.input}
                  returnKeyType="default"
                />
                <View style={styles.composerBottom}>
                  <Text style={styles.hint}>PersianGPT ممکن است اشتباه کند.</Text>
                  <Pressable
                    onPress={() => sendMessage()}
                    disabled={!prompt.trim() || busy}
                    style={[styles.sendButton, (!prompt.trim() || busy) && styles.sendDisabled]}
                  >
                    {busy ? <ActivityIndicator size="small" color="#17131f" /> : <Text style={styles.sendArrow}>↑</Text>}
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </>
        )}
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>ساخته‌شده با PersianGPT</Text>
        <View style={styles.footerLinks}>
          <Pressable onPress={() => openLegalPage("https://persiangpt.ca-ce15.workers.dev/privacy.html")}><Text style={styles.footerLink}>حریم خصوصی</Text></Pressable>
          <Pressable onPress={() => openLegalPage("https://persiangpt.ca-ce15.workers.dev/terms.html")}><Text style={styles.footerLink}>شرایط استفاده</Text></Pressable>
        </View>
        <Text style={styles.footerText}>نسخه ۱.۰</Text>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#101114" },
  root: { flex: 1, backgroundColor: "#101114" },
  header: { minHeight: 68, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)", gap: 10 },
  headerButton: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "#1b1c22" },
  headerButtonText: { color: "#d8d2e8", fontSize: 20 },
  brandMark: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#c4b5fd", alignItems: "center", justifyContent: "center" },
  brandLetter: { color: "#17131f", fontWeight: "900", fontSize: 20 },
  headerTitle: { flex: 1, alignItems: "flex-start" },
  brandName: { color: "#f0eff4", fontSize: 15, fontWeight: "800" },
  headerSubtitle: { color: "#9695a0", fontSize: 10, marginTop: 2 },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: "#8fc7a5" },
  liveText: { color: "#b7b7c1", fontSize: 10 },
  conversation: { flex: 1 },
  welcomeContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 17, paddingVertical: 18 },
  welcome: { alignItems: "center", width: "100%" },
  heroIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: "#c4b5fd", alignItems: "center", justifyContent: "center", marginBottom: 17 },
  heroStar: { color: "#211a31", fontSize: 29 },
  eyebrow: { color: "#b7a5ed", fontSize: 11, marginBottom: 9 },
  welcomeTitle: { color: "#f0eff4", fontSize: 29, lineHeight: 43, fontWeight: "800", textAlign: "center" },
  welcomeDescription: { color: "#9999a4", fontSize: 11, textAlign: "center", marginTop: 7, marginBottom: 24 },
  suggestions: { width: "100%", gap: 9 },
  suggestion: { flexDirection: "row", alignItems: "center", backgroundColor: "#191a20", borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", borderRadius: 12, padding: 12, gap: 12 },
  suggestionIcon: { color: "#b7a5ed", fontSize: 19, width: 24, textAlign: "center" },
  suggestionCopy: { flex: 1, alignItems: "flex-start" },
  suggestionTitle: { color: "#e5e3eb", fontWeight: "700", fontSize: 12 },
  suggestionDetail: { color: "#8d8d99", fontSize: 10, lineHeight: 17, marginTop: 3, textAlign: "right" },
  messageContent: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 24 },
  messageRow: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 9, marginBottom: 17 },
  userMessage: { },
  aiMessage: { },
  messageAvatar: { width: 31, height: 31, borderRadius: 10, backgroundColor: "#34313e", alignItems: "center", justifyContent: "center" },
  userAvatar: { backgroundColor: "#51466f" },
  avatarText: { color: "#e9e3ff", fontSize: 11, fontWeight: "800" },
  messageBubble: { flex: 1, alignItems: "flex-start", paddingTop: 2 },
  messageAuthor: { color: "#bcb6d0", fontSize: 11, fontWeight: "700", marginBottom: 5 },
  messageText: { color: "#e3e2e9", fontSize: 13, lineHeight: 24, textAlign: "right", width: "100%" },
  composerWrap: { marginHorizontal: 12, marginBottom: 9, backgroundColor: "#1b1c22", borderWidth: 1, borderColor: "rgba(255,255,255,0.13)", borderRadius: 15, padding: 11 },
  input: { color: "#eeeef2", fontSize: 13, lineHeight: 22, minHeight: 48, maxHeight: 130, padding: 3, writingDirection: "rtl" },
  composerBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  hint: { color: "#777985", fontSize: 9 },
  sendButton: { width: 34, height: 34, borderRadius: 10, backgroundColor: "#c4b5fd", alignItems: "center", justifyContent: "center" },
  sendDisabled: { backgroundColor: "#45434d" },
  sendArrow: { color: "#17131f", fontSize: 22, fontWeight: "700", marginTop: -2 },
  errorBox: { backgroundColor: "rgba(230,185,107,0.08)", borderWidth: 1, borderColor: "rgba(230,185,107,0.2)", borderRadius: 10, padding: 11, marginTop: 8 },
  errorText: { color: "#d7c39f", fontSize: 11, lineHeight: 19, textAlign: "right" },
  footer: { minHeight: 29, paddingHorizontal: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.06)" },
  footerText: { color: "#696b76", fontSize: 9 },
  footerLinks: { flexDirection: "row", alignItems: "center", gap: 12 },
  footerLink: { color: "#bca5e8", fontSize: 9 },
  drawer: { flex: 1, padding: 16 },
  newChatButton: { backgroundColor: "rgba(167,139,250,0.12)", borderWidth: 1, borderColor: "rgba(196,181,253,0.24)", padding: 14, borderRadius: 11, alignItems: "center" },
  newChatText: { color: "#e4dcff", fontSize: 13, fontWeight: "700" },
  drawerHeading: { color: "#aaaab4", fontSize: 11, textAlign: "right", marginTop: 24, marginBottom: 10 },
  historyList: { flex: 1 },
  emptyHistory: { color: "#777985", fontSize: 11, textAlign: "right", padding: 10 },
  historyRow: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 9, paddingVertical: 8, borderRadius: 8, marginBottom: 3 },
  historyRowActive: { backgroundColor: "rgba(255,255,255,0.06)" },
  historyOpen: { flex: 1 },
  historyTitle: { color: "#c4c3cd", fontSize: 11, textAlign: "right" },
  deleteButton: { paddingHorizontal: 7, paddingVertical: 2 },
  deleteText: { color: "#999", fontSize: 18 },
  drawerFoot: { color: "#747580", fontSize: 9, textAlign: "center", paddingVertical: 10 }
});
