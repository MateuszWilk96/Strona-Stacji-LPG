// Proste wyszukiwanie BM25 we fragmentach OWU (bez zewnętrznych bibliotek).
import index from "../data/owu-index.json" with { type: "json" };

const STOP = new Set(
  "a aby albo ale bez by być czy dla do gdy go i ich ile im jak jaki jakie jest jeśli jego jej już lub ma mam może na nad nie o od po pod przez przy się są ta tak te to tu u w we z za ze że czym jaka jakim moje mój mam".split(" ")
);

const fold = (s) =>
  s.toLowerCase()
    .replace(/ą/g, "a").replace(/ć/g, "c").replace(/ę/g, "e").replace(/ł/g, "l").replace(/ń/g, "n")
    .replace(/ó/g, "o").replace(/ś/g, "s").replace(/[źż]/g, "z");

// Bardzo prosty "stemming": pierwsze 5 znaków słowa (polska fleksja).
export const tokenize = (s) =>
  fold(String(s))
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.slice(0, 5));

const docs = index.chunks.map((c) => {
  const meta = index.documents.find((d) => d.id === c.d) || {};
  const tokens = tokenize(`${meta.insurer} ${meta.product} ${c.t}`);
  const tf = new Map();
  tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
  return { chunk: c, meta, tf, len: tokens.length };
});

const N = docs.length;
const avgLen = docs.reduce((sum, d) => sum + d.len, 0) / Math.max(N, 1);
const df = new Map();
docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));

const INSURER_HINTS = [
  { re: /\bhdi\b/i, insurer: "HDI" },
  { re: /\bwar(t|c)/i, insurer: "Warta" },
  { re: /\bpzu\b/i, insurer: "PZU" },
  { re: /uni\s?auto|ergo|hestia/i, insurer: "UniAuto" },
];

/** Zwraca najlepsze fragmenty OWU dla pytania (opcjonalnie zawężone do towarzystwa). */
export function searchOwu(query, limit = 5) {
  const q = tokenize(query);
  if (!q.length) return [];

  const hinted = INSURER_HINTS.filter((h) => h.re.test(query)).map((h) => h.insurer);
  const k1 = 1.4, b = 0.75;

  return docs
    .filter((d) => !hinted.length || hinted.some((name) => String(d.meta.insurer).startsWith(name)))
    .map((d) => {
      let score = 0;
      q.forEach((t) => {
        const f = d.tf.get(t);
        if (!f) return;
        const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
        score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgLen)));
      });
      return { score, d };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map(({ d }) => ({
      source: `${d.meta.insurer} – ${d.meta.product}${d.meta.symbol ? ` (${d.meta.symbol})` : ""}${d.meta.validFrom ? `, OWU od ${d.meta.validFrom}` : ""}, str. ${d.chunk.p}${d.chunk.s ? `, ${d.chunk.s}` : ""}`,
      url: d.meta.url || "",
      text: d.chunk.t,
    }));
}

export const owuDocuments = index.documents;
