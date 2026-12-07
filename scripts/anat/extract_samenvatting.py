"""Zet de anatomiesamenvatting (PDF) om naar gestructureerde JSON + figuren.

De tekst wordt letterlijk overgenomen; alleen de structuur (hoofdstuk > sectie > blok) wordt herkend.
De bronmap wordt alleen gelezen.

Gebruik (vanuit anatomie-trainer/):  python scripts/anat/extract_samenvatting.py
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "histologie en anatomie 1" / "anatomie" / "Anatomie I - Samenvatting.pdf"
UIT = WORTEL / "src" / "vakken" / "anatomie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-anatomie"


def slug(t: str) -> str:
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    stop = ("de", "het", "een", "en", "van", "in", "op", "bij", "der")
    return "-".join([d for d in re.split(r"[^a-z0-9]+", t) if d and d not in stop][:4])


def soort_span(s) -> str:
    g, font, kleur = round(s["size"], 1), s["font"], s["color"]
    if g >= 20:
        return "titel"
    if g == 14.0:
        return "h2"
    if g == 11.5:
        return "h3"
    if g == 10.0 and "Semi" in font:
        return "h4"
    if g == 8.0 and "Semi" in font:
        return "bijschrift"
    if g == 7.8:
        return "bron"
    if g == 7.5:
        return "voet"
    return "tekst"


def opmaak(spans) -> str:
    """Spans -> tekst met **vet** en ~cursief~; aangrenzende stukken met dezelfde stijl worden samengevoegd."""
    stukken = []
    for s in spans:
        stijl = "**" if "Semi" in s["font"] or "Bold" in s["font"] else "~" if "Italic" in s["font"] else ""
        if stukken and (stukken[-1][0] == stijl or not s["text"].strip()):
            stukken[-1][1] += s["text"]
        else:
            stukken.append([stijl, s["text"]])
    uit = ""
    for stijl, t in stukken:
        kern = t.strip()
        if not kern:
            uit += t
            continue
        voor = t[: len(t) - len(t.lstrip())]
        na = t[len(t.rstrip()) :]
        uit += f"{voor}{stijl}{kern}{stijl}{na}"
    return uit


def plak(a: str, b: str) -> str:
    a, b = a.rstrip(), b.lstrip()
    # zelfde stijl loopt over twee regels door
    for m in ("**", "~"):
        if a.endswith(m) and b.startswith(m):
            return a[: -len(m)] + " " + b[len(m) :]
    if re.search(r"[A-Za-zÀ-ÿ]-$", a) and re.match(r"[a-zà-ÿ]", b) and not re.match(r"(en|of)\b", b):
        return a + b
    return f"{a} {b}"


def regels_van(pagina):
    ruw = []
    for blok in pagina.get_text("dict")["blocks"]:
        if blok["type"] != 0:
            continue
        for l in blok["lines"]:
            spans = [s for s in l["spans"] if s["text"]]
            if not "".join(s["text"] for s in spans).strip():
                continue
            ruw.append({"x0": l["bbox"][0], "y0": l["bbox"][1], "x1": l["bbox"][2], "spans": spans,
                        "soort": soort_span(max(spans, key=lambda s: len(s["text"])))})
    ruw.sort(key=lambda r: (r["y0"], r["x0"]))
    uit = []
    for r in ruw:  # stukken op dezelfde hoogte (bv. opsommingsteken + tekst) samenvoegen
        v = uit[-1] if uit else None
        if v and v["soort"] == r["soort"] and abs(v["y0"] - r["y0"]) < 3 and r["soort"] not in ("bijschrift", "bron"):
            samen = sorted([v, r], key=lambda q: q["x0"])
            v["spans"] = samen[0]["spans"] + [dict(samen[0]["spans"][-1], text=" ", font="Inter")] + samen[1]["spans"]
            v["x0"], v["x1"] = samen[0]["x0"], max(v["x1"], r["x1"])
        else:
            uit.append(r)
    return uit


def formules(pagina):
    """Formules staan als vectortekening in de PDF: knip ze uit als afbeelding."""
    rects = [d["rect"] for d in pagina.get_drawings()]
    rects = sorted((r for r in rects if not (r.width > 400 and r.height < 3)), key=lambda r: r.y0)
    groepen = []
    for r in rects:
        if groepen and r.y0 - groepen[-1].y1 < 5:
            groepen[-1] |= r
        else:
            groepen.append(pymupdf.Rect(r))
    return [g for g in groepen if g.width > 40 and 5 < g.height < 60 and g.width < 480]


def main():
    doc = pymupdf.open(BRON)
    FIGS.mkdir(parents=True, exist_ok=True)
    UIT.parent.mkdir(parents=True, exist_ok=True)
    hoofdstukken = []
    sectie = None
    open_blok = None  # alinea of lijst waaraan nog geplakt kan worden
    wachtrij = []  # figuren wachten tot de lopende alinea af is
    vorige = None  # (pagina, y0)
    nfig = 0

    def spoel():
        nonlocal wachtrij
        if sectie is not None:
            sectie["blokken"].extend(wachtrij)
            wachtrij = []

    def sluit():
        nonlocal open_blok
        open_blok = None
        spoel()

    def nieuwe_sectie(titel):
        nonlocal sectie
        sluit()
        sectie = {"titel": titel, "blokken": []}
        hoofdstukken[-1]["secties"].append(sectie)

    def voeg(blok):
        nonlocal open_blok
        sluit()
        if sectie is None or sectie not in hoofdstukken[-1]["secties"]:
            nieuwe_sectie("Inleiding")
        sectie["blokken"].append(blok)
        open_blok = blok

    def bewaar(pagina, rect, naam):
        zoom = max(1.5, min(3.0, 900 / rect.width))
        pm = pagina.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=rect, alpha=False)
        pm.save(FIGS / naam, jpg_quality=82)

    kop_vorige = None
    los = []  # bijschriften onderaan een pagina waarvan de figuur op de volgende staat
    for p, pagina in enumerate(doc):
        if p == 0:
            continue  # titelblad + inhoudsopgave
        regels = regels_van(pagina)
        beelden = [pymupdf.Rect(b["bbox"]) for b in pagina.get_text("dict")["blocks"] if b["type"] == 1]
        bijschriften = [r for r in regels if r["soort"] == "bijschrift"]
        bronnen = [r for r in regels if r["soort"] == "bron"]
        invoeg = []
        gebruikt = set()
        for b in sorted(beelden, key=lambda r: (round(r.y0 / 10), r.x0)):
            kop = [r for r in bijschriften if abs(r["x0"] - b.x0) < 30 and -2 < b.y0 - r["y0"] < 45 and id(r) not in gebruikt]
            voet = [r for r in bronnen if abs(r["x0"] - b.x0) < 30 and -4 < r["y0"] - b.y1 < 30 and id(r) not in gebruikt]
            gebruikt.update(id(r) for r in kop + voet)
            if not kop and voet and b.y0 < 60:
                kop = [r for r in los if abs(r["x0"] - b.x0) < 30]
            nfig += 1
            naam = f"s{p + 1:02d}_{nfig:03d}.jpg"
            bewaar(pagina, b, naam)
            tekst = " ".join("".join(s["text"] for s in r["spans"]).strip() for r in kop)
            bron = " ".join("".join(s["text"] for s in r["spans"]).strip() for r in voet)
            invoeg.append({"y0": b.y0 - 14, "soort": "figuur", "blok": {"t": "figuur", "bestand": naam, "bijschrift": tekst, "bron": bron}})
        los = [r for r in bijschriften if id(r) not in gebruikt]
        for f in formules(pagina):
            nfig += 1
            naam = f"s{p + 1:02d}_{nfig:03d}.jpg"
            bewaar(pagina, f + (-4, -4, 4, 4), naam)
            invoeg.append({"y0": f.y0, "soort": "formule", "blok": {"t": "figuur", "bestand": naam, "bijschrift": "", "bron": ""}})

        for r in sorted(regels + invoeg, key=lambda r: r["y0"]):
            soort = r["soort"]
            if soort in ("bijschrift", "bron", "voet", "titel"):
                continue
            if soort == "figuur":
                if open_blok is None and sectie is not None:
                    sectie["blokken"].append(r["blok"])
                else:
                    wachtrij.append(r["blok"])
                continue
            if soort == "formule":
                voeg(r["blok"])
                open_blok = None
                vorige = (p, r["y0"])
                continue
            kaal = "".join(s["text"] for s in r["spans"]).strip()
            if soort in ("h2", "h3", "h4"):
                if kop_vorige and kop_vorige[0] == soort and kop_vorige[1] == p and r["y0"] - kop_vorige[2] < 22:
                    kop_vorige[3]["titel" if soort != "h4" else "tekst"] += " " + kaal  # kop over twee regels
                    kop_vorige[2] = r["y0"]
                    continue
                if soort == "h2":
                    sluit()
                    hoofdstukken.append({"titel": kaal, "secties": []})
                    sectie = None
                    doel = hoofdstukken[-1]
                elif soort == "h3":
                    nieuwe_sectie(kaal)
                    doel = sectie
                else:
                    voeg({"t": "kop4", "tekst": kaal})
                    doel = open_blok
                    open_blok = None
                kop_vorige = [soort, p, r["y0"], doel]
                vorige = (p, r["y0"])
                continue
            kop_vorige = None
            tekst = opmaak(r["spans"]).strip()
            nieuw_stuk = vorige is None or (vorige[0] == p and r["y0"] - vorige[1] > 18.5)
            paginawissel = vorige is not None and vorige[0] != p
            punt = re.match(r"^(•|◦|•)\s*", kaal)
            nummer = re.match(r"^(\d{1,2})\.\s+", kaal) if 52.5 < r["x0"] < 62 else None
            if punt or nummer:
                item = re.sub(r"^\**~*(•|◦|\d{1,2}\.)\**~*\s*", "", tekst)
                if punt and r["x0"] > 68:
                    item = "↳ " + item
                soort_lijst = "ul" if punt else "ol"
                if open_blok is not None and open_blok["t"] == soort_lijst:
                    open_blok["items"].append(item)
                else:
                    blok = {"t": soort_lijst, "items": [item]}
                    if nummer and nummer.group(1) != "1":
                        blok["start"] = int(nummer.group(1))
                    voeg(blok)
            elif open_blok is not None and open_blok["t"] in ("ul", "ol") and r["x0"] > 62 and not (nieuw_stuk and r["x0"] < 56):
                open_blok["items"][-1] = plak(open_blok["items"][-1], tekst)
            elif open_blok is not None and open_blok["t"] == "p" and not nieuw_stuk and not kaal.startswith("!!"):
                if paginawissel and re.search(r"[.!?:)][*~]*$", open_blok["tekst"]):
                    voeg({"t": "p", "tekst": tekst})
                else:
                    open_blok["tekst"] = plak(open_blok["tekst"], tekst)
            else:
                voeg({"t": "p", "tekst": tekst})
            vorige = (p, r["y0"])
    sluit()

    # "!! Let op" en "!! Ezelsbruggetje" worden kaders; ids toekennen
    nummer_van = lambda t: int(m.group(1)) if (m := re.match(r"Hoofdstuk (\d+):", t)) else None
    uit, grotelijn, inleiding = [], None, None
    for h in hoofdstukken:
        n = nummer_van(h["titel"])
        titel = re.sub(r"^Hoofdstuk \d+:\s*", "", h["titel"])
        if titel == "Samenvatting Anatomie I":
            continue
        code = f"an{n}" if n else ("grotelijn" if titel.startswith("Slot") else "an0")
        gezien = set()
        secties = []
        for s in h["secties"]:
            if not s["blokken"]:
                continue
            sid = f"{code}-{slug(s['titel']) or 'sectie'}"
            k = 2
            while sid in gezien:
                sid = f"{code}-{slug(s['titel'])}-{k}"
                k += 1
            gezien.add(sid)
            for i, b in enumerate(s["blokken"]):
                if b["t"] == "p":
                    m = re.match(r"^~!!\s*(Let op|Ezelsbruggetje)[^:]*:\s*(.*)$", b["tekst"])
                    if m:
                        rest = m.group(2).replace("~", "").strip()
                        s["blokken"][i] = {"t": "callout", "soort": "letop" if m.group(1) == "Let op" else "ezelsbruggetje", "tekst": rest}
            secties.append({"id": sid, "titel": s["titel"], "blokken": s["blokken"]})
        deel = {"id": f"H{n}" if n else code, "titel": titel, "secties": secties}
        if code == "grotelijn":
            deel["titel"] = "De grote lijn en oefenvragen"
            grotelijn = deel
        else:
            uit.append(deel)
    UIT.write_text(json.dumps({"hoofdstukken": uit, "grotelijn": grotelijn}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in uit + [grotelijn]:
        print(h["id"], h["titel"], "::", len(h["secties"]), "secties,", sum(len(s["blokken"]) for s in h["secties"]), "blokken,",
              sum(b["t"] == "figuur" for s in h["secties"] for b in s["blokken"]), "figuren")
    print("figuren bewaard:", nfig)


main()
