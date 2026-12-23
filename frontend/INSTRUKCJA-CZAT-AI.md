# Asystent AI (czat) na stronie ubezpieczeń

## Jak działa
- Widżet `src/components/insurance/ChatWidget.jsx` (lewy dolny róg na stronach `/ubezpieczenia`).
- Funkcja `netlify/functions/insurance-chat.mjs` wysyła pytanie do OpenAI (model `gpt-4.1-mini`, można zmienić zmienną `CHAT_MODEL`).
  Używa tej samej zmiennej `OPENAI_API_KEY`, co odczyt dowodu rejestracyjnego.
- Odpowiada wyłącznie na podstawie: godzin otwarcia i kalendarza (święta ustawowe liczone automatycznie, w tym Wigilia),
  FAQ z podstron (`src/data/insuranceLandings.js`) oraz fragmentów OWU z pliku `netlify/functions/data/owu-index.json`.
- Nie doradza wyboru produktu, nie podaje cen, odmawia przyjęcia PESEL.

## Panel /admin → Ustawienia strony
- **Godziny otwarcia agencji** – format `08:00-17:00`, puste pole = zamknięte.
- **Zamknięte w święta ustawowe** – domyślnie tak.
- **Dni specjalne** – np. 31.12 `08:00-12:00` albo urlop (puste godziny = zamknięte).
- **Asystent AI** – włączanie/wyłączanie czatu.

## Dodawanie kolejnych OWU
1. Wrzuć PDF do `owu/pdf/` (katalog nie trafia do repozytorium).
2. Dopisz wpis do `owu/owu-sources.json` (plik, towarzystwo, produkt, symbol, data, link).
3. `pip install pymupdf && python scripts/build_owu_index.py`
4. Zatwierdź zmieniony `netlify/functions/data/owu-index.json`.
