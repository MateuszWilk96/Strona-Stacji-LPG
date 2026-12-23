// Asystent AI strony ubezpieczeń: godziny otwarcia, święta, FAQ i fragmenty OWU.
// Klucz OPENAI_API_KEY jest tylko po stronie serwera (ten sam, co w vehicle-scan).
import defaultSiteConfig from "../../src/config/siteConfig.js";
import landings from "../../src/data/insuranceLandings.js";
import { calendarContext } from "./lib/agency-calendar.mjs";
import { searchOwu, owuDocuments } from "./lib/owu-search.mjs";

const MAX_MESSAGES = 8;
const MAX_CHARS = 600;
const hits = new Map(); // prosty limit zapytań na IP (w obrębie jednej instancji funkcji)

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 25;
}

const looksLikePesel = (text) => /\d{11}/.test(String(text).replace(/\D/g, "")) || /\bpesel\b/i.test(text);

async function loadSettings() {
  const base = process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (!base) return defaultSiteConfig;
  try {
    const res = await fetch(`${base}/data/site-data.json`, { headers: { "cache-control": "no-cache" } });
    if (!res.ok) return defaultSiteConfig;
    const cms = await res.json();
    return { ...defaultSiteConfig, ...cms, openingHours: { ...defaultSiteConfig.openingHours, ...(cms.openingHours || {}) } };
  } catch {
    return defaultSiteConfig;
  }
}

function faqContext() {
  return Object.entries(landings)
    .map(([slug, page]) =>
      [`### ${page.heading} (https://twojastrefa.com.pl/ubezpieczenia/${slug})`, page.lead, ...page.points.map((p) => `- ${p}`), ...page.faq.map((f) => `P: ${f.q}\nO: ${f.a}`)].join("\n")
    )
    .join("\n\n");
}

function instructions(settings, owuHits) {
  const phones = [settings.phones?.agent1, settings.phones?.agent2].filter(Boolean).join(" lub ");
  const owuList = owuDocuments.map((d) => `${d.insurer} – ${d.product}`).join("; ");
  return `Jesteś asystentem na stronie multiagencji ubezpieczeniowej "${settings.brands?.insurance}" (${settings.address?.full}).
Odpowiadasz po polsku, krótko (zwykle 2–6 zdań), zwykłym tekstem bez formatowania Markdown.

ZASADY:
- Odpowiadaj WYŁĄCZNIE na podstawie informacji poniżej (dane agencji, kalendarz, FAQ, fragmenty OWU). Jeśli czegoś tam nie ma – powiedz, że nie masz tej informacji, i zaproponuj kontakt z agentem.
- Nie wybieraj za klienta produktu ani towarzystwa, nie podawaj cen ani składek, nie obiecuj wypłaty odszkodowania. Opisujesz, co mówią warunki ubezpieczenia; o dopasowaniu oferty decyduje rozmowa z agentem.
- Przy informacjach z OWU zawsze podaj źródło (towarzystwo, produkt, strona/paragraf) i dodaj, że wiążące są pełne OWU i treść polisy, a zakres zależy od wybranego wariantu.
- Nie proś o PESEL, numery dokumentów ani dane zdrowotne. Jeśli klient je poda – nie powtarzaj ich i poproś o kontakt telefoniczny.
- O godziny otwarcia i to, czy biuro pracuje w danym dniu, odpowiadaj według kalendarza poniżej (uwzględnia święta).
- Dodatkowo zaproponuj 3 krótkie pytania uzupełniające (do 60 znaków), które klient może zadać dalej, naturalnie wynikające z rozmowy, np. po pytaniu o assistance w Warcie: "Jak wygląda assistance w PZU?", "Czy assistance obejmuje auto zastępcze?". Jeśli pytanie dotyczyło konkretnego towarzystwa, jedno z pytań niech dotyczy tego samego tematu w innym towarzystwie z bazy OWU (np. Warta → PZU, PZU → Warta lub UniAuto). Pytania muszą dotyczyć tematów, na które możesz odpowiedzieć (godziny, oferta, FAQ, OWU z bazy), pisane z perspektywy klienta.
- Na końcu, gdy to pomocne, zaproś do kontaktu: tel. ${phones}, WhatsApp ${settings.phones?.agent1}, biuro ${settings.address?.full}.

DANE AGENCJI:
Telefony: ${phones}. E-mail: ${settings.emails?.insurance}. Współpracujemy z wieloma towarzystwami i porównujemy ich oferty.

KALENDARZ I GODZINY:
${calendarContext(settings)}

FAQ I OPIS OFERTY:
${faqContext()}

DOSTĘPNE OWU W BAZIE: ${owuList}.
FRAGMENTY OWU PASUJĄCE DO PYTANIA:
${owuHits.length ? owuHits.map((h, i) => `[${i + 1}] Źródło: ${h.source}${h.url ? ` (${h.url})` : ""}\n${h.text}`).join("\n\n") : "(brak pasujących fragmentów)"}`;
}

export default async function handler(request) {
  if (request.method !== "POST") return Response.json({ error: "Metoda niedozwolona." }, { status: 405 });

  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "Asystent nie jest skonfigurowany." }, { status: 503 });

  const ip = request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for") || "unknown";
  if (rateLimited(ip)) return Response.json({ error: "Zbyt wiele pytań. Spróbuj za kilka minut lub zadzwoń do nas." }, { status: 429 });

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 8000) return Response.json({ error: "Zbyt długa wiadomość." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Nieprawidłowe zapytanie." }, { status: 400 });
  }

  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  const last = [...messages].reverse().find((m) => m.role === "user");
  if (!last) return Response.json({ error: "Brak pytania." }, { status: 400 });

  if (looksLikePesel(last.content)) {
    return Response.json({
      ok: true,
      answer: "Dla bezpieczeństwa nie podawaj w czacie numeru PESEL ani numerów dokumentów. Agent uzupełni potrzebne dane podczas rozmowy telefonicznej lub w biurze.",
    });
  }

  const settings = await loadSettings();
  if (settings.chat && settings.chat.enabled === false) {
    return Response.json({ error: "Asystent jest chwilowo wyłączony." }, { status: 503 });
  }

  const recentUserText = messages.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" ");
  const aboutHours = /godzin|otwar|czynne|pracujecie|świę|swie|niedziel|sobot|wigili|sylwest|urlop/i.test(last.content);
  const aboutInsurance = /ubezpiecz|owu|assist|holow|polis|szkod|odszkod|wariant|\b(oc|ac|nnw)\b|szyb|opon|pomoc w drodze/i.test(last.content);
  const owuHits = aboutHours && !aboutInsurance ? [] : searchOwu(recentUserText, 5);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.CHAT_MODEL || "gpt-4.1-mini",
        store: false,
        max_output_tokens: 600,
        temperature: 0.2,
        instructions: instructions(settings, owuHits),
        input: messages.map((m) => ({ role: m.role, content: m.content })),
        text: {
          format: {
            type: "json_schema",
            name: "odpowiedz_asystenta",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["answer", "suggestions"],
              properties: {
                answer: { type: "string", description: "Odpowiedź dla klienta, zwykły tekst." },
                suggestions: { type: "array", items: { type: "string" }, description: "3 krótkie pytania uzupełniające." },
              },
            },
          },
        },
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      console.error("insurance-chat OpenAI error", response.status, result?.error?.message);
      return Response.json({ error: "Asystent jest chwilowo niedostępny. Zadzwoń do nas lub napisz na WhatsApp." }, { status: 502 });
    }

    const raw =
      result.output_text ||
      (result.output || []).flatMap((o) => o.content || []).filter((c) => c.type === "output_text").map((c) => c.text).join("\n");

    let answer = String(raw || "").trim();
    let suggestions = [];
    try {
      const parsed = JSON.parse(answer);
      answer = String(parsed.answer || "").trim();
      suggestions = (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
        .map((s) => String(s).trim())
        .filter((s) => s && s.length <= 90 && !looksLikePesel(s))
        .slice(0, 3);
    } catch {
      // Model zwrócił zwykły tekst – pokazujemy go bez podpowiedzi.
    }

    return Response.json({
      ok: true,
      answer: answer || "Nie mam teraz odpowiedzi – zadzwoń do nas, chętnie pomożemy.",
      suggestions,
    });
  } catch (error) {
    console.error("insurance-chat error", error);
    return Response.json({ error: "Wystąpił błąd połączenia z asystentem." }, { status: 502 });
  }
}
