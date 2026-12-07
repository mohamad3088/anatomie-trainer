"""Zet de celbiologie-samenvatting (Markdown) om naar gestructureerde JSON + figuren.

De tekst wordt letterlijk overgenomen; alleen de structuur (hoofdstuk > sectie > blok) wordt
herkend. Opmaak: **vet** blijft, *cursief* wordt ~cursief~. Formules blijven LaTeX (KaTeX).
De bronmap wordt alleen gelezen.

Gebruik (vanuit anatomie-trainer/):  python scripts/cel/extract_samenvatting.py
"""
import json, re, shutil, sys, unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "celbiologie" / "_bron_samenvatting"
UIT = WORTEL / "src" / "vakken" / "celbiologie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-cel"


def slug(t: str) -> str:
    t = t.replace("⁺", "").replace("⁻", "").replace("²", "").replace("₂", "2").replace("₃", "3").replace("β", "beta").replace("γ", "gamma").replace("α", "alfa").replace("τ", "tau").replace("Δ", "delta")
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    delen = [d for d in re.split(r"[^a-z0-9]+", t) if d and d not in ("de", "het", "een", "en", "van", "in", "op", "via", "bij", "der")]
    return "-".join(delen[:4])


def opmaak(t: str) -> str:
    # *cursief* -> ~cursief~ (niet de dubbele sterretjes van vet)
    t = re.sub(r"(?<![*\w])\*(?![*\s])(.+?)(?<![*\s])\*(?![*\w])", r"~\1~", t)
    return t.strip()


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
        blokken.append({"t": "p", "tekst": opmaak(" ".join(buf))})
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


def main():
    hoofdstukken = [lees(BRON / f"H{i}.md", f"cb{i}") for i in range(1, 9)]
    grotelijn = lees(BRON / "Z1_grotelijn.md", "grotelijn")
    oefen = lees(BRON / "Z2_oefenvragen.md", "oefenvragen")
    intro = lees(BRON / "H0.md", "intro")
    UIT.parent.mkdir(parents=True, exist_ok=True)
    FIGS.mkdir(parents=True, exist_ok=True)
    figs = []
    for h in hoofdstukken + [grotelijn, oefen, intro]:
        for s in h["secties"]:
            for b in s["blokken"]:
                if b["t"] == "figuur":
                    figs.append(b["bestand"])
    for f in set(figs):
        shutil.copyfile(BRON / "figuren" / f, FIGS / f)
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, "grotelijn": grotelijn, "oefenvragen": oefen, "intro": intro}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in hoofdstukken:
        print(h["id"], h["titel"], "—", ", ".join(s["id"] for s in h["secties"]))
    print("figuren:", len(set(figs)))


main()
