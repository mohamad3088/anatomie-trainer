"""Zet de samenvatting Biostatistiek (Markdown) om naar gestructureerde JSON + figuren.

Kopie van scripts/cel/extract_samenvatting.py. De tekst wordt letterlijk overgenomen; alleen de
structuur (hoofdstuk > sectie > blok) wordt herkend. Formules in ```latex-blokken blijven LaTeX (KaTeX).
De bronmap wordt alleen gelezen.

Gebruik (vanuit anatomie-trainer/):  python scripts/biostat/extract_samenvatting.py
"""
import json, re, shutil, sys, unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "2e bachelor" / "Biostatistiek" / "_bron_samenvatting"
UIT = WORTEL / "src" / "vakken" / "biostatistiek" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-biostat"


def slug(t: str) -> str:
    t = t.replace("⁺", "").replace("⁻", "").replace("²", "").replace("₂", "2").replace("₃", "3").replace("β", "beta").replace("γ", "gamma").replace("α", "alfa").replace("τ", "tau").replace("Δ", "delta")
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    delen = [d for d in re.split(r"[^a-z0-9]+", t) if d and d not in ("de", "het", "een", "en", "van", "in", "op", "via", "bij", "der")]
    return "-".join(delen[:4])


def opmaak(t: str) -> str:
    # **vet** en *cursief* blijven staan (ui/Tekst.tsx); een ontsnapte asterisk (α\*) wordt een gewoon teken
    return t.replace("\\*", "∗").strip()


def lees_blokken(regels):
    blokken, i, bijschrift = [], 0, None
    n = len(regels)
    while i < n:
        r = regels[i]
        s = r.strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):
            taal = s[3:]
            buf = []
            i += 1
            while not regels[i].strip().startswith("```"):
                buf.append(regels[i])
                i += 1
            i += 1
            blokken.append({"t": "formule", "tekst": "\n".join(buf).strip(), "tex": taal == "latex"})
            continue
        m = re.match(r"!\[.*?\]\(figuren/(.+?)\)", s)
        if m:
            bestand = m.group(1)
            bron = ""
            j = i + 1
            while j < n and not regels[j].strip():
                j += 1
            if j < n and regels[j].strip().startswith("*Bron:"):
                bron = regels[j].strip().strip("*")
                i = j + 1
            else:
                i += 1
            blokken.append({"t": "figuur", "bestand": bestand, "bijschrift": bijschrift or "", "bron": bron})
            bijschrift = None
            continue
        # vetgedrukte regel vlak voor een figuur = bijschrift
        if re.fullmatch(r"\*\*[^*]+\*\*", s):
            j = i + 1
            while j < n and not regels[j].strip():
                j += 1
            if j < n and regels[j].strip().startswith("!["):
                bijschrift = s.strip("*")
                i += 1
                continue
        if s.startswith("#### "):
            blokken.append({"t": "kop4", "tekst": opmaak(s[5:])})
            i += 1
            continue
        if s.startswith("|"):
            rijen = []
            while i < n and regels[i].strip().startswith("|"):
                cellen = [c.strip() for c in re.split(r"(?<!\\)\|", regels[i].strip().strip("|"))]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in cellen):
                    rijen.append([opmaak(c.replace("\\|", "|")) for c in cellen])
                i += 1
            blokken.append({"t": "tabel", "rijen": rijen})
            continue
        lm = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", r)
        if lm:
            genummerd = lm.group(2)[0].isdigit()
            start = int(lm.group(2)[:-1]) if genummerd else None
            items = []
            while i < n:
                x = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", regels[i])
                if x:
                    diep = len(x.group(1)) >= 2
                    if not diep and x.group(2)[0].isdigit() != genummerd:
                        break
                    items.append(("↳ " if diep else "") + opmaak(x.group(3)))
                    i += 1
                elif regels[i].startswith("  ") and regels[i].strip() and items:
                    items[-1] += " " + opmaak(regels[i].strip())
                    i += 1
                else:
                    break
            b = {"t": "ol" if genummerd else "ul", "items": items}
            if genummerd and start != 1:
                b["start"] = start
            blokken.append(b)
            continue
        cm = re.match(r"^\*!! (Let op|Ezelsbruggetje):\*\s*(.*)$", s) or re.match(r"^\*!! (Let op|Ezelsbruggetje):\s*(.*?)\*?$", s)
        if cm:
            blokken.append({"t": "callout", "soort": "letop" if cm.group(1) == "Let op" else "ezelsbruggetje", "tekst": opmaak(cm.group(2).strip())})
            i += 1
            continue
        buf = [s]
        i += 1
        while i < n and regels[i].strip() and not re.match(r"^\s*([-*]\s|\d+\.\s|\||```|#|!\[)", regels[i]):
            buf.append(regels[i].strip())
            i += 1
        # in de oefenvragen staan vraag en antwoord op aparte regels: die blijven apart
        tekst = buf[0]
        for x in buf[1:]:
            tekst += ("\n" if x.startswith(("**", "*(")) else " ") + x
        blokken.append({"t": "p", "tekst": opmaak(tekst)})
    return blokken


def lees(pad: Path, code: str):
    regels = pad.read_text(encoding="utf-8").splitlines()
    titel = ""
    secties, huidige, kop = [], [], None
    gebruikt = set()

    def sluit():
        blokken = lees_blokken(huidige)
        if not blokken:
            return
        t = kop or "Inleiding"
        sid = f"{code}-{slug(t) or 'inleiding'}"
        k = 2
        while sid in gebruikt:
            sid = f"{code}-{slug(t)}-{k}"
            k += 1
        gebruikt.add(sid)
        secties.append({"id": sid, "titel": t, "blokken": blokken})

    for r in regels:
        if r.startswith("## "):
            titel = re.sub(r"^Hoofdstuk \d+:\s*", "", r[3:].strip())
            continue
        if r.startswith("### "):
            sluit()
            kop = r[4:].strip()
            huidige = []
            continue
        huidige.append(r)
    sluit()
    return {"id": code.upper() if code.startswith("cb") else code, "titel": titel, "secties": secties}


def controleer(delen, bronnen):
    """Geen ruwe Markdown/LaTeX in gewone tekst, en geen woord uit de bron kwijt."""
    fouten, tekst = [], []
    for d in delen:
        tekst.append(d["titel"])
        for s in d["secties"]:
            tekst.append(s["titel"])
            for b in s["blokken"]:
                if b["t"] == "formule":
                    if not b["tex"]:
                        tekst.append(b["tekst"])
                    continue
                stukken = b.get("items") or [c for r in b.get("rijen", []) for c in r] or [b.get("tekst") or b.get("bijschrift", "") + " " + b.get("bron", "")]
                for t in stukken:
                    for merk in ("$", "![", "!!", "```"):
                        if merk in t:
                            fouten.append(f"{s['id']}: {merk!r} staat als gewone tekst: {t[:80]}")
                    if t.replace("**", "").replace("*", "").count("\\"):
                        fouten.append(f"{s['id']}: backslash in gewone tekst: {t[:80]}")
                    tekst.append(t)
    woorden = lambda t: re.findall(r"[^\W_]{4,}", t, re.UNICODE)
    heeft = set(woorden(" ".join(tekst)))
    for pad in bronnen:
        ruw = re.sub(r"```.*?```", " ", pad.read_text(encoding="utf-8"), flags=re.S)
        ruw = re.sub(r"!\[.*?\]\(.*?\)", " ", ruw)
        ruw = ruw.replace("Ezelsbruggetje", " ").replace("Let op", " ").replace("Hoofdstuk", " ")
        weg = sorted(set(woorden(ruw)) - heeft)
        if weg:
            fouten.append(f"{pad.name}: woorden verdwenen: {weg[:12]}")
    return fouten


def main():
    bestanden = [BRON / "H0.md"] + [BRON / f"H{i}.md" for i in range(1, 14)] + [BRON / "Z1_grotelijn.md", BRON / "Z2_oefenvragen.md", BRON / "Z3_nietverwerkt.md"]
    codes = [f"bs{i}" for i in range(14)] + ["grotelijn", "bs14", "bs15"]
    delen = {code: lees(pad, code) for code, pad in zip(codes, bestanden)}
    for code, d in delen.items():
        d["id"] = code.upper() if code.startswith("bs") else code
    hoofdstukken = [delen[f"bs{i}"] for i in range(16)]
    fouten = controleer(hoofdstukken + [delen["grotelijn"]], bestanden)
    UIT.parent.mkdir(parents=True, exist_ok=True)
    FIGS.mkdir(parents=True, exist_ok=True)
    figs = {b["bestand"] for d in delen.values() for s in d["secties"] for b in s["blokken"] if b["t"] == "figuur"}
    for f in figs:
        shutil.copyfile(BRON / "figuren" / f, FIGS / f)
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, "grotelijn": delen["grotelijn"]}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for h in hoofdstukken:
        print(h["id"], h["titel"], "—", ", ".join(s["id"] for s in h["secties"]))
    print("figuren:", len(figs))
    if fouten:
        print("\n".join(fouten))
        sys.exit(1)


main()
