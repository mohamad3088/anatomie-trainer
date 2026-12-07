"""Zet de psychologie-samenvatting (Markdown) om naar gestructureerde JSON + figuren.

De tekst wordt letterlijk overgenomen; alleen de structuur (hoofdstuk > sectie > blok) wordt herkend.
De bronmap wordt alleen gelezen. Dia-uitsneden (H<n>_d<nr>.png) staan in .gitignore: ze werken lokaal,
maar worden niet gepubliceerd zonder toestemming.

Gebruik (vanuit anatomie-trainer/):  python scripts/psy/extract_samenvatting.py
"""
import json
import re
import shutil
import sys
import unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "psychologie voor artsen" / "samenvatting_bron"
UIT = WORTEL / "src" / "vakken" / "psychologie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-psy"

LIJST = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def slug(t: str) -> str:
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    stop = ("de", "het", "een", "en", "van", "in", "op", "via", "bij", "der")
    return "-".join([d for d in re.split(r"[^a-z0-9]+", t) if d and d not in stop][:4])


def opmaak(t: str) -> str:
    # *cursief* -> ~cursief~ (niet de dubbele sterretjes van vet)
    return re.sub(r"(?<![*\w])\*(?![*\s])(.+?)(?<![*\s])\*(?![*\w])", r"~\1~", t).strip()


def lees_blokken(regels):
    blokken, i, bijschrift = [], 0, None
    n = len(regels)
    while i < n:
        r = regels[i]
        s = r.strip()
        if not s:
            i += 1
            continue
        m = re.match(r"!\[.*?\]\(\.\./fig/(.+?)\)", s)
        if m:
            bron = ""
            j = i + 1
            while j < n and not regels[j].strip():
                j += 1
            if j < n and regels[j].strip().startswith("*Bron:"):
                bron = regels[j].strip().strip("*")
                i = j + 1
            else:
                i += 1
            blokken.append({"t": "figuur", "bestand": m.group(1), "bijschrift": bijschrift or "", "bron": bron})
            bijschrift = None
            continue
        if re.fullmatch(r"\*\*Fig\.[^*]*\*\*", s):
            bijschrift = re.sub(r"^Fig\.\s*", "", s.strip("*"))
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
        lm = LIJST.match(r)
        if lm:
            genummerd = lm.group(2)[0].isdigit()
            start = int(lm.group(2)[:-1]) if genummerd else None
            items = []
            while i < n:
                x = LIJST.match(regels[i])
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
        cm = re.match(r"^\*!! (Let op|Ezelsbruggetje)[^:*]*:\s*(.*?)\*?$", s)
        if cm:
            soort = "letop" if cm.group(1) == "Let op" else "ezelsbruggetje"
            blokken.append({"t": "callout", "soort": soort, "tekst": opmaak(cm.group(2).strip())})
            i += 1
            continue
        buf = [s]
        i += 1
        while i < n and regels[i].strip() and not re.match(r"^\s*([-*]\s|\d+\.\s|\||#|!\[|\*!!|\*\*Fig\.)", regels[i]):
            buf.append(regels[i].strip())
            i += 1
        blokken.append({"t": "p", "tekst": opmaak(" ".join(buf))})
    return blokken


def lees(pad: Path, code: str):
    titel = ""
    secties, huidige, kop = [], [], None
    gebruikt = set()

    def sluit():
        blokken = lees_blokken(huidige)
        if not blokken:
            return
        t = (kop or "Inleiding").replace("*", "")
        sid = f"{code}-{slug(t) or 'inleiding'}"
        k = 2
        while sid in gebruikt:
            sid = f"{code}-{slug(t)}-{k}"
            k += 1
        gebruikt.add(sid)
        secties.append({"id": sid, "titel": t, "blokken": blokken})

    for r in pad.read_text(encoding="utf-8").splitlines():
        if r.startswith("## ") and not titel:
            titel = re.sub(r"^Hoofdstuk \d+:\s*", "", r[3:].strip())
            continue
        if r.startswith("### ") or r.startswith("## "):
            sluit()
            kop = r.lstrip("#").strip()
            huidige = []
            continue
        if r.startswith("# ") or r.strip() == "---":
            continue
        huidige.append(r)
    sluit()
    return {"id": code.upper() if code.startswith("ps") else code, "titel": titel, "secties": secties}


def main():
    md = BRON / "md"
    hoofdstukken = [lees(md / f"H{i:02d}.md", f"ps{i}") for i in range(1, 11)]
    grotelijn = lees(md / "H11.md", "grotelijn")
    UIT.parent.mkdir(parents=True, exist_ok=True)
    FIGS.mkdir(parents=True, exist_ok=True)
    figs = {b["bestand"] for h in hoofdstukken + [grotelijn] for s in h["secties"] for b in s["blokken"] if b["t"] == "figuur"}
    for f in figs:
        shutil.copyfile(BRON / "fig" / f, FIGS / f)
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, "grotelijn": grotelijn}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in hoofdstukken + [grotelijn]:
        print(h["id"], h["titel"], "::", " | ".join(s["id"] for s in h["secties"]))
    print("figuren:", len(figs))


main()
