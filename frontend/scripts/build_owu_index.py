"""Buduje indeks fragmentów OWU dla czatu AI.

Użycie (z katalogu frontend):
    pip install pymupdf
    python scripts/build_owu_index.py

Dokumenty opisuje plik owu/owu-sources.json (plik PDF, towarzystwo, produkt, symbol,
data obowiązywania, link źródłowy). PDF-y wrzuca się do katalogu owu/pdf/ (nie są
wgrywane do repozytorium – patrz .gitignore). Wynik: netlify/functions/data/owu-index.json.
"""
import json, re, sys, pathlib
import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = ROOT / "owu" / "owu-sources.json"
PDF_DIR = ROOT / "owu" / "pdf"
OUT = ROOT / "netlify" / "functions" / "data" / "owu-index.json"
CHUNK = 1100

def clean(text):
    text = text.replace("\u00ad", "").replace("­", "")
    text = re.sub(r"-\n(?=[a-ząćęłńóśźż])", "", text)      # dzielenie wyrazów
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{2,}", "\n", text)
    return text.strip()

def chunks(text):
    paras = [p.strip() for p in re.split(r"\n(?=§\s*\d+|\d+\.\s|[A-ZĄĆĘŁŃÓŚŹŻ ]{6,}\n)", text) if p.strip()]
    buf, out = "", []
    for p in paras:
        if len(buf) + len(p) > CHUNK and buf:
            out.append(buf.strip()); buf = ""
        while len(p) > CHUNK * 1.6:
            out.append(p[:CHUNK]); p = p[CHUNK - 150:]
        buf += " " + p
    if buf.strip():
        out.append(buf.strip())
    return out

def main():
    docs = json.loads(SOURCES.read_text(encoding="utf-8"))
    index = {"documents": [], "chunks": []}
    for i, d in enumerate(docs):
        pdf = PDF_DIR / d["file"]
        if not pdf.exists():
            print(f"BRAK PLIKU: {pdf}", file=sys.stderr); continue
        doc = pymupdf.open(pdf)
        meta = {k: d.get(k, "") for k in ("insurer", "product", "symbol", "validFrom", "url")}
        meta["id"] = i
        index["documents"].append(meta)
        section = ""
        for pno, page in enumerate(doc, start=1):
            for c in chunks(clean(page.get_text())):
                m = re.findall(r"§\s*\d+", c)
                if m: section = m[-1].replace(" ", "")
                index["chunks"].append({"d": i, "p": pno, "s": section, "t": c})
        print(f"{d['insurer']} {d['product']}: {doc.page_count} stron")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Zapisano {len(index['chunks'])} fragmentów -> {OUT} ({OUT.stat().st_size // 1024} KB)")

if __name__ == "__main__":
    main()
