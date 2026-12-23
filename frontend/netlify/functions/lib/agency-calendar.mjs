// Godziny otwarcia, polskie święta ustawowe i dni specjalne – dla czatu AI.

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_NAMES = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const addDays = (d, n) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));

/** Niedziela Wielkanocna (algorytm Meeusa/Jonesa/Butchera), data w UTC. */
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

/** Dni ustawowo wolne od pracy w Polsce (od 2025 r. także Wigilia). */
export function polishHolidays(year) {
  const e = easter(year);
  const fixed = [
    ["01-01", "Nowy Rok"], ["01-06", "Święto Trzech Króli"], ["05-01", "Święto Pracy"],
    ["05-03", "Święto Konstytucji 3 Maja"], ["08-15", "Wniebowzięcie NMP"], ["11-01", "Wszystkich Świętych"],
    ["11-11", "Narodowe Święto Niepodległości"], ["12-25", "Boże Narodzenie (1. dzień)"],
    ["12-26", "Boże Narodzenie (2. dzień)"],
  ];
  if (year >= 2025) fixed.push(["12-24", "Wigilia Bożego Narodzenia"]);

  const list = fixed.map(([md, name]) => ({ date: `${year}-${md}`, name }));
  list.push(
    { date: iso(e), name: "Wielkanoc" },
    { date: iso(addDays(e, 1)), name: "Poniedziałek Wielkanocny" },
    { date: iso(addDays(e, 49)), name: "Zielone Świątki" },
    { date: iso(addDays(e, 60)), name: "Boże Ciało" },
  );
  return list.sort((x, y) => x.date.localeCompare(y.date));
}

/** Dzisiejsza data w strefie Europe/Warsaw jako obiekt Date (UTC, północ). */
export function todayInWarsaw(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  const [y, m, d] = parts.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function timeInWarsaw(now = new Date()) {
  return new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit" }).format(now);
}

/** Godziny dla konkretnego dnia: { hours: "08:00-17:00" | "", reason }. */
export function hoursFor(date, settings) {
  const key = iso(date);
  const special = (settings.specialDays || []).find((s) => s && s.date && String(s.date).slice(0, 10) === key);
  if (special) return { hours: special.hours || "", reason: special.note || "dzień specjalny" };

  const holiday = polishHolidays(date.getUTCFullYear()).find((h) => h.date === key);
  if (holiday && settings.closedOnPublicHolidays !== false) return { hours: "", reason: `święto: ${holiday.name}` };

  const regular = (settings.openingHours || {})[DAY_KEYS[date.getUTCDay()]] || "";
  return { hours: regular, reason: holiday ? `święto: ${holiday.name} (otwarte wg godzin)` : "" };
}

/** Tekstowy opis godzin i kalendarz na najbliższe dni – kontekst dla modelu. */
export function calendarContext(settings, now = new Date(), days = 45) {
  const today = todayInWarsaw(now);
  const oh = settings.openingHours || {};
  const label = (v) => (v ? v.replace("-", "–") : "zamknięte");
  const lines = [
    `Dziś: ${DAY_NAMES[today.getUTCDay()]}, ${iso(today)}, godzina ${timeInWarsaw(now)} (czas polski).`,
    `Stałe godziny otwarcia biura: pon ${label(oh.mon)}, wt ${label(oh.tue)}, śr ${label(oh.wed)}, czw ${label(oh.thu)}, pt ${label(oh.fri)}, sob ${label(oh.sat)}, niedz ${label(oh.sun)}.`,
    settings.closedOnPublicHolidays !== false
      ? "W dni ustawowo wolne od pracy biuro jest zamknięte (chyba że w kalendarzu poniżej podano inaczej)."
      : "W święta biuro działa według stałych godzin, chyba że w kalendarzu podano inaczej.",
    `Kalendarz na najbliższe ${days} dni (data – dzień – godziny – uwagi):`,
  ];
  for (let i = 0; i < days; i += 1) {
    const d = addDays(today, i);
    const { hours, reason } = hoursFor(d, settings);
    lines.push(`${iso(d)} – ${DAY_NAMES[d.getUTCDay()]} – ${label(hours)}${reason ? ` – ${reason}` : ""}`);
  }
  const year = today.getUTCFullYear();
  const holidays = [...polishHolidays(year), ...polishHolidays(year + 1)].map((h) => `${h.date} ${h.name}`);
  lines.push(`Święta ustawowe ${year}–${year + 1}: ${holidays.join("; ")}.`);
  return lines.join("\n");
}
