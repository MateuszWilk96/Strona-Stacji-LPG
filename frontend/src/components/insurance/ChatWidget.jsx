import { useEffect, useRef, useState } from "react";
import { useSettings } from "../../context/SettingsContext";

const GREETING = {
  role: "assistant",
  content:
    "Dzień dobry! Jestem asystentem AI Twojej Strefy Ubezpieczeń. Odpowiem na pytania o godziny otwarcia, naszą ofertę i zapisy ogólnych warunków ubezpieczeń (np. jak działa assistance w Warcie).",
};

const SUGGESTIONS = [
  "W jakich godzinach jesteście otwarci?",
  "Czy pracujecie w najbliższą sobotę?",
  "Jak działa assistance w Warcie?",
  "Kiedy najlepiej zmienić OC?",
];

const looksLikePesel = (text) => /\d{11}/.test(text.replace(/\D/g, "")) || /\bpesel\b/i.test(text);

/** Czat z asystentem AI (prawy dolny róg nad przyciskami kontaktu jest zajęty – czat jest po lewej). */
export default function ChatWidget() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [followUps, setFollowUps] = useState(SUGGESTIONS);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  if (settings.chat && settings.chat.enabled === false) return null;

  async function send(text) {
    const question = text.trim();
    if (!question || sending) return;

    if (looksLikePesel(question)) {
      setError("Nie wpisuj w czacie numeru PESEL ani numerów dokumentów.");
      return;
    }

    const next = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError("");
    setFollowUps([]);
    setSending(true);

    try {
      const response = await fetch("/.netlify/functions/insurance-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING).slice(-8) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Asystent jest chwilowo niedostępny.");
      setMessages([...next, { role: "assistant", content: result.answer }]);
      setFollowUps(Array.isArray(result.suggestions) ? result.suggestions.slice(0, 3) : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 print:hidden">
      {open && (
        <section
          aria-label="Asystent AI"
          className="mb-3 flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-emerald-100"
        >
          <header className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div>
              <p className="font-bold">Asystent AI</p>
              <p className="text-xs text-emerald-100">{settings.brands.insurance}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Zamknij czat" className="rounded-full px-2 text-2xl leading-none hover:bg-white/10">
              ×
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-emerald-50/50 p-4 text-sm">
            {messages.map((m, i) => (
              <p
                key={i}
                className={`whitespace-pre-line rounded-2xl px-4 py-2 ${
                  m.role === "user" ? "ml-8 bg-emerald-700 text-white" : "mr-8 bg-white text-slate-800 shadow"
                }`}
              >
                {m.content}
              </p>
            ))}

            {!sending && followUps.length > 0 && (
              <div className="flex flex-wrap gap-2" aria-label="Szybkie pytania">
                {followUps.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-left text-emerald-900 hover:bg-emerald-50">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {sending && <p className="mr-8 rounded-2xl bg-white px-4 py-2 text-slate-500 shadow">Piszę odpowiedź…</p>}
            {error && <p role="alert" className="font-semibold text-red-700">{error}</p>}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="border-t border-slate-200 p-3"
          >
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={600}
                placeholder="Zadaj pytanie…"
                aria-label="Twoje pytanie"
                className="form-input py-2"
              />
              <button type="submit" disabled={sending || !input.trim()} className="rounded-lg bg-emerald-700 px-4 font-bold text-white disabled:opacity-50">
                Wyślij
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-slate-500">
              Asystent AI odpowiada na podstawie informacji ze strony i fragmentów OWU. Może się mylić – to nie jest porada ani
              oferta. Wiążące są pełne OWU i polisa. Nie podawaj danych osobowych.
            </p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full bg-amber-400 px-4 py-3 font-bold text-slate-900 shadow-lg hover:bg-amber-300"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
          <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2zm3 6v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z" />
        </svg>
        <span className="hidden sm:inline">{open ? "Zamknij czat" : "Zapytaj asystenta"}</span>
      </button>
    </div>
  );
}
