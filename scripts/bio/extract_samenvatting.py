"""Zet de biochemie-samenvatting (PDF, geprint uit Chromium) om naar gestructureerde JSON + figuren.

De tekst wordt letterlijk overgenomen: alleen structuur (hoofdstuk > subkop > blok) en opmaak
(**vet**, ~cursief~) worden teruggewonnen uit de fontmetadata. Formules (KaTeX) staan als
handmatig overgetikte unicode in FORMULES hieronder.

Gebruik (vanuit anatomie-trainer/):  python scripts/bio/extract_samenvatting.py
"""
import json, re, sys, unicodedata
from pathlib import Path
import pymupdf

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
PDF = WORTEL.parent / "biochemie en moleculaire biologie" / "Biochemie samenvatting (volledig).pdf"
UIT = WORTEL / "src" / "vakken" / "biochemie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-bio"

# (pagina, volgnummer op die pagina) -> overgetikte formule(regels)
FORMULES: dict = json.loads((Path(__file__).parent / "formules.json").read_text(encoding="utf-8")) if (Path(__file__).parent / "formules.json").exists() else {}

doc = pymupdf.open(PDF)
_stijl: dict = {}


def stijl(font: str) -> str:
    if font not in _stijl:
        s = ""
        m = re.search(r"\((\d+) 0 R\)", font)
        if m:
            k = doc.xref_get_key(int(m.group(1)), "FontDescriptor")
            o = doc.xref_object(int(k[1].split()[0]), compressed=True)
            w = re.search(r"FontWeight (\d+)", o)
            if w and int(w.group(1)) >= 600:
                s += "b"
            n = re.search(r"FontName/([\w+\-]+)", o)
            if n and "Italic" in n.group(1):
                s += "i"
        else:
            if "Bold" in font:
                s += "b"
            if "Italic" in font or "Oblique" in font:
                s += "i"
        _stijl[font] = s
    return _stijl[font]


def midden(b):
    return ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)


def binnen(p, r):
    return r[0] - 1 <= p[0] <= r[2] + 1 and r[1] - 1 <= p[1] <= r[3] + 1


def regels_van(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            spans = [s for s in l["spans"] if s["text"]]
            if not spans or not "".join(s["text"] for s in spans).strip():
                continue
            if round(spans[0]["size"], 1) == 6.0:  # voettekst
                continue
            out.append({
                "bbox": l["bbox"], "x": l["bbox"][0], "y": l["bbox"][1], "x1": l["bbox"][2],
                "size": round(max(s["size"] for s in spans), 1), "color": spans[0]["color"],
                "katex": any("KaTeX" in s["font"] for s in spans),
                "runs": [[s["text"], stijl(s["font"])] for s in spans],
            })
    return out


def plak(runs_a, runs_b):
    """Voeg twee regels samen (zinsloop over de regeleinden heen)."""
    if not runs_a:
        return [r[:] for r in runs_b]
    a = [r[:] for r in runs_a]
    b = [r[:] for r in runs_b]
    a[-1][0] = a[-1][0].rstrip()
    b[0][0] = b[0][0].lstrip()
    einde = a[-1][0]
    volgend = b[0][0]
    if einde.endswith("-") and len(einde) > 1 and not einde[-2].isspace() and not re.match(r"(en|of|tot)\b", volgend):
        sep = ""
    elif einde.endswith("/") and len(einde) > 1 and not einde[-2].isspace():
        sep = ""
    else:
        sep = " "
    if sep:
        # spatie krijgt de stijl die beide kanten delen
        gedeeld = "".join(c for c in a[-1][1] if c in b[0][1])
        a.append([" ", gedeeld])
    return a + b


def markup(runs) -> str:
    samen = []
    for t, s in runs:
        t = unicodedata.normalize("NFC", t.replace("​", "").replace("\xa0", " "))
        if not t:
            continue
        if samen and (samen[-1][1] == s or not t.strip()):
            samen[-1][0] += t
        else:
            samen.append([t, s])
    uit = ""
    for t, s in samen:
        kern = t.strip()
        if not kern:
            uit += t
            continue
        voor = t[: len(t) - len(t.lstrip())]
        na = t[len(t.rstrip()):]
        if "i" in s:
            kern = f"~{kern}~"
        if "b" in s:
            kern = f"**{kern}**"
        uit += voor + kern + na
    uit = re.sub(r"[ \t]+", " ", uit).strip()
    return uit.replace("****", "").replace("~~", "")


def kaal(runs) -> str:
    return re.sub(r"\s+", " ", "".join(r[0] for r in runs)).strip()


# ---------- stap 1: alle elementen in leesvolgorde ----------
elementen = []  # {t: kop2|kop3|regel|tabel|figuur|formule, page, y, ...}
for pn, page in enumerate(doc, start=1):
    regels = regels_van(page)
    tabellen = page.find_tables().tables
    beelden = []
    for im in page.get_images(full=True):
        beelden.append((page.get_image_bbox(im), im[0]))
    items = []
    # tabellen
    for t in tabellen:
        rijen = []
        for rij in t.rows:
            cellen = []
            for c in rij.cells:
                if c is None:
                    cellen.append("")
                    continue
                in_cel = sorted([r for r in regels if binnen(midden(r["bbox"]), c)], key=lambda r: (round(r["y"]), r["x"]))
                runs = []
                for r in in_cel:
                    runs = plak(runs, r["runs"])
                cellen.append(markup(runs))
            rijen.append(cellen)
        items.append({"t": "tabel", "y": t.bbox[1], "rijen": rijen, "page": pn})
    regels = [r for r in regels if not any(binnen(midden(r["bbox"]), t.bbox) for t in tabellen)]
    # formules: KaTeX-regels die dicht bij elkaar staan vormen één formule
    katex = sorted([r for r in regels if r["katex"]], key=lambda r: r["y"])
    groepen = []
    for r in katex:
        if groepen and r["y"] - groepen[-1][-1]["y"] < 14:
            groepen[-1].append(r)
        else:
            groepen.append([r])
    formule_regels = set()
    for i, g in enumerate(groepen):
        top = min(r["bbox"][1] for r in g)
        bot = max(r["bbox"][3] for r in g)
        # alleen 'display'-formules (op eigen regel); inline KaTeX blijft in de zin
        if any(not r["katex"] and top - 2 <= midden(r["bbox"])[1] <= bot + 2 for r in regels):
            continue
        for r in g:
            formule_regels.add(id(r))
        sleutel = f"{pn}-{i}"
        items.append({"t": "formule", "y": top, "page": pn, "sleutel": sleutel, "ruw": " ".join(kaal(r["runs"]) for r in sorted(g, key=lambda r: r["x"])),
                      "clip": [min(r["bbox"][0] for r in g), top, max(r["x1"] for r in g), bot]})
    for bbox, xref in beelden:
        items.append({"t": "figuur", "y": bbox.y0, "xref": xref, "page": pn})
    for r in regels:
        if id(r) in formule_regels:
            continue
        items.append({"t": "regel", "y": r["y"], "page": pn, **{k: r[k] for k in ("x", "x1", "size", "color", "runs")}})
    items.sort(key=lambda e: (e["y"], e.get("x", 0)))
    elementen += items

# ---------- stap 2: blokken en secties ----------
CALLOUTS = [("!! Let op", "letop"), ("!! Ezelsbruggetje", "ezelsbruggetje"), ("(les", "les"), ("(werkzitting", "werkzitting"),
            ("(concept check", "conceptcheck"), ("(proefexamen", "proefexamen"), ("(aanvulling", "aanvulling"), ("(dia", "dia"),
            ("(key technique", "techniek"), ("(human connection", "kliniek"), ("(info", "info")]

hoofdstukken: list = []
huidig_h = None
sectie = None
blok = None  # lopende tekstblok
vorige = None
fig_teller: dict = {}
formules_gevonden = []


def sluit():
    global blok
    if blok is None:
        return
    runs = blok.pop("runs")
    tekst = markup(runs)
    plat = kaal(runs)
    doelen = sectie["blokken"]
    if blok["t"] == "li":
        soort = "ol" if blok["nr"] is not None else "ul"
        if doelen and doelen[-1]["t"] == soort:
            doelen[-1]["items"].append(tekst)
        else:
            nieuw = {"t": soort, "items": [tekst]}
            if soort == "ol":
                nieuw["start"] = blok["nr"]
            doelen.append(nieuw)
    elif blok["t"] == "caption":
        if doelen and doelen[-1]["t"] == "figuur":
            doelen[-1]["bijschrift"] = tekst
            m = re.search(r"Bron:\s*(.+?)\.?$", plat)
            if m:
                doelen[-1]["bron"] = m.group(1)
        else:
            doelen.append({"t": "p", "tekst": tekst})
    else:
        soort = next((s for begin, s in CALLOUTS if plat.startswith(begin)), None)
        if soort:
            doelen.append({"t": "callout", "soort": soort, "tekst": tekst})
        elif all("b" in s for t, s in runs if t.strip()) and len(plat) < 90:
            doelen.append({"t": "kop4", "tekst": plat})
        else:
            doelen.append({"t": "p", "tekst": tekst})
    blok = None


def nieuwe_sectie(titel):
    global sectie
    sectie = {"id": f"{huidig_h['id'].lower()}-s{len(huidig_h['secties']) + 1}", "titel": titel, "pagina": 0, "blokken": []}
    huidig_h["secties"].append(sectie)


for e in elementen:
    if e["t"] == "regel" and e["size"] >= 13:
        titel = kaal(e["runs"])
        if e["size"] > 18:
            continue
        if huidig_h and sectie and blok:
            sluit()
        m = re.match(r"Hoofdstuk (\d+): (.+)", titel)
        if m:
            huidig_h = {"id": f"H{m.group(1)}", "titel": m.group(2), "secties": []}
        else:
            slug = {"Inleiding": "intro", "De grote lijn": "grotelijn", "Wat nog niet verwerkt is": "rest"}.get(titel, "oefenvragen")
            huidig_h = {"id": slug, "titel": titel, "secties": []}
        hoofdstukken.append(huidig_h)
        sectie = None
        vorige = None
        continue
    if huidig_h is None:
        continue
    if e["t"] == "regel" and 10 <= e["size"] < 13 and "KaTeX" not in e["runs"][0][1]:
        titel = kaal(e["runs"])
        # tweede regel van een lange kop
        if vorige and vorige["t"] == "kop3" and e["y"] - vorige["y"] < 18 and e["page"] == vorige["page"]:
            sectie["titel"] += " " + titel
            vorige = {**e, "t": "kop3"}
            continue
        if sectie:
            sluit()
        nieuwe_sectie(titel)
        sectie["pagina"] = e["page"]
        vorige = {**e, "t": "kop3"}
        continue
    if sectie is None:
        nieuwe_sectie("Overzicht" if huidig_h["id"].startswith("H") else huidig_h["titel"])
        sectie["pagina"] = e["page"]
    if e["t"] == "tabel":
        sluit()
        b = sectie["blokken"]
        if b and b[-1]["t"] == "tabel" and vorige and vorige.get("page") == e["page"] - 1 and len(b[-1]["rijen"][0]) == len(e["rijen"][0]):
            rijen = e["rijen"][1:] if e["rijen"][0] == b[-1]["rijen"][0] else e["rijen"]
            b[-1]["rijen"] += rijen
        else:
            b.append({"t": "tabel", "rijen": e["rijen"]})
        vorige = e
        continue
    if e["t"] == "figuur":
        sluit()
        h = huidig_h["id"].lower()
        fig_teller[h] = fig_teller.get(h, 0) + 1
        img = doc.extract_image(e["xref"])
        naam = f"{h}-{fig_teller[h]:02d}.{'jpg' if img['ext'] == 'jpeg' else img['ext']}"
        FIGS.mkdir(parents=True, exist_ok=True)
        (FIGS / naam).write_bytes(img["image"])
        sectie["blokken"].append({"t": "figuur", "id": f"{h}-fig{fig_teller[h]}", "bestand": naam, "w": img["width"], "h": img["height"], "bijschrift": "", "bron": ""})
        vorige = e
        continue
    if e["t"] == "formule":
        sluit()
        tekst = FORMULES.get(e["sleutel"])
        formules_gevonden.append((e["sleutel"], e["page"], e["ruw"], e["clip"]))
        for regel in (tekst if isinstance(tekst, list) else [tekst or e["ruw"]]):
            if regel:
                sectie["blokken"].append({"t": "formule", "tekst": regel})
        vorige = e
        continue

    # gewone tekstregel
    plat = kaal(e["runs"])
    caption = e["size"] == 8.2
    nr = re.match(r"^(\d{1,2})\.\s", plat) if 60 <= e["x"] < 80 else None
    inspring = e["x"] >= 80 and not caption
    gap = None
    if vorige and vorige["t"] == "regel" and vorige["page"] == e["page"]:
        gap = e["y"] - vorige["y"]
    nieuw = False
    if blok is None:
        nieuw = True
    elif caption != (blok["t"] == "caption"):
        nieuw = True
    elif nr:
        nieuw = True
    elif blok["t"] == "li" and not inspring:
        nieuw = True
    elif blok["t"] == "p" and inspring:
        nieuw = True
    elif gap is not None:
        if blok["t"] == "li" and blok["nr"] is not None:
            nieuw = gap > 18  # genummerd item: alleen een nieuw nummer start een nieuw item
        elif blok["t"] == "li":
            nieuw = gap > 14.1 and kaal(vorige["runs"]).endswith((".", ":", ";", ")", "?")) and not plat[:1].islower()
        else:
            nieuw = gap > 15.5
    elif vorige and vorige["t"] == "regel":  # paginagrens
        eind = kaal(vorige["runs"])
        nieuw = eind.endswith((".", ":", "!", "?", ".)")) and not plat[:1].islower()
    else:
        nieuw = True
    if nieuw:
        sluit()
        if caption:
            blok = {"t": "caption", "runs": []}
        elif nr:
            blok = {"t": "li", "nr": int(nr.group(1)), "runs": []}
            tekst = "".join(r[0] for r in e["runs"])
            knip = len(re.match(r"^\s*\d{1,2}\.\s*", tekst).group(0))
            runs = []
            for t, s in e["runs"]:
                if knip >= len(t):
                    knip -= len(t)
                    continue
                runs.append([t[knip:], s])
                knip = 0
            e = {**e, "runs": runs}
        elif inspring:
            blok = {"t": "li", "nr": None, "runs": []}
        else:
            blok = {"t": "p", "runs": []}
    blok["runs"] = plak(blok["runs"], e["runs"])
    vorige = e

if sectie:
    sluit()

UIT.parent.mkdir(parents=True, exist_ok=True)
UIT.write_text(json.dumps({"bron": "Biochemie samenvatting (volledig).pdf", "hoofdstukken": hoofdstukken}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

print("hoofdstukken:", [(h["id"], len(h["secties"])) for h in hoofdstukken])
from collections import Counter
c = Counter(b["t"] for h in hoofdstukken for s in h["secties"] for b in s["blokken"])
print("blokken:", dict(c))
print("callouts:", dict(Counter(b["soort"] for h in hoofdstukken for s in h["secties"] for b in s["blokken"] if b["t"] == "callout")))
if "--formules" in sys.argv:
    for i, (k, p, ruw, clip) in enumerate(formules_gevonden):
        print(k, p, ruw)
        doc[p - 1].get_pixmap(dpi=140, clip=pymupdf.Rect(40, clip[1] - 4, 556, clip[3] + 4)).save(str(Path(sys.argv[-1]) / f"f_{k}.png"))
