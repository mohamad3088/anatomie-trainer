"""Leest de genummerde dia's (Jacobs) voor "Benoem op beeld".
Per dia: tekstvakken met alleen een getal = markers (middelpunt, relatief 0–1); de legende = tekstvak met regels
"N. naam" / "N, naam" / "naam (N)"; rode tekst = geen examenstof (buitenExamen). Het afdekvlak = de legende.
Gebruik: python -I -X utf8 scripts/thk/parse_dias.py <map met pptx/ppsx> <map met png per deck> [--schrijf]
Schrijft src/vakken/ontleedkunde-thk/inhoud/beelden.json en kopieert de gebruikte png's naar public/figs-thk-dia/.
"""
import io, json, re, shutil, sys, zipfile
from pathlib import Path
from pptx import Presentation
from PIL import Image

WORTEL = Path(__file__).resolve().parents[2]
UIT = WORTEL / "src" / "vakken" / "ontleedkunde-thk" / "inhoud" / "beelden.json"
FIG = WORTEL / "public" / "figs-thk-dia"
DECKS = {
    "Schedel_deel_1_wz": ("Schedel deel 1 (werkzitting)", "hoofdhals", "H1"),
    "Schedel_deel_2_wz": ("Schedel deel 2 (werkzitting)", "hoofdhals", "H1"),
    "THK_osteologie_extremiteiten": ("Osteologie extremiteiten", "lichaam", "H2"),
    "Halswervels": ("Halswervels", "hoofdhals", "H2"),
    "bekken": ("Bekken", "lichaam", "H2"),
    "wervelzuil_bekken_bovenste_lidmaat_onderste_lidmaat": ("Wervelzuil, bekken en ledematen", "lichaam", "H2"),
    "reeks1": ("Oefenreeks 1", "hoofdhals", "H1"),
    "reeks2": ("Oefenreeks 2", "hoofdhals", "H1"),
}


def open_pres(p: Path):
    data = p.read_bytes()
    if p.suffix.lower() == ".ppsx":
        zin = zipfile.ZipFile(io.BytesIO(data))
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as zout:
            for it in zin.infolist():
                b = zin.read(it.filename)
                if it.filename == "[Content_Types].xml":
                    b = b.replace(b"slideshow.main+xml", b"presentation.main+xml")
                zout.writestr(it, b)
        data = buf.getvalue()
    return Presentation(io.BytesIO(data))


def is_rood(run):
    try:
        rgb = str(run.font.color.rgb)
    except Exception:
        return False
    r, g, b = int(rgb[0:2], 16), int(rgb[2:4], 16), int(rgb[4:6], 16)
    return r > 180 and g < 90 and b < 90


def vormen(shapes, dx=0, dy=0):
    for s in shapes:
        if s.shape_type == 6:  # group
            yield from vormen(s.shapes)
        else:
            yield s


def _norm(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


NAMEN, REGIO = {}, {}
for _f in (WORTEL / "src" / "vakken" / "ontleedkunde-thk" / "databank").glob("H*.json"):
    for _e in json.loads(_f.read_text(encoding="utf-8"))["entiteiten"]:
        for _n in [_e["naam"], *(_e.get("synoniemen") or [])]:
            NAMEN.setdefault(_norm(_n), _e["naam"])
            REGIO.setdefault(_norm(_n), _e["regio"])


def regio_van(items, standaard):
    """meerderheid van de regio's van de benoemde structuren (die in de databank staan); anders die van de reeks"""
    tel = {}
    for it in items:
        r = REGIO.get(_norm(it["naam"]))
        if r:
            tel[r] = tel.get(r, 0) + 1
    return max(tel, key=tel.get) if tel else standaard


def bekende_naam(voor: str):
    """langste reeks laatste woorden (max 6) die een naam uit de databank is"""
    w = voor.split()
    for k in range(min(6, len(w)), 0, -1):
        n = _norm(" ".join(w[-k:]))
        if n in NAMEN:
            return " ".join(w[-k:]).strip(" ,;:.")
    return None


RX_NR = re.compile(r"^\s*(\d{1,2})\s*[.,):]\s*(.+?)\s*$")
RX_HAAK = re.compile(r"\((\d{1,2})\)")


def legende_regels(tf):
    """[(nr, naam, rood)] uit een tekstvak"""
    uit = []
    for p in tf.paragraphs:
        tekst = "".join(r.text for r in p.runs).strip()
        if not tekst:
            continue
        rood = bool(p.runs) and all(is_rood(r) or not r.text.strip() for r in p.runs)
        # meerdere items op één regel gescheiden door " | " of tab
        for deel in re.split(r"\s*[|\t]\s*", tekst):
            m = RX_NR.match(deel)
            if m:
                uit.append((int(m.group(1)), m.group(2).strip(" ;"), rood))
        # zinnen met (N)
        if not any(RX_NR.match(d) for d in re.split(r"\s*[|\t]\s*", tekst)):
            for m in RX_HAAK.finditer(tekst):
                voor = tekst[: m.start()].rstrip()
                naam = bekende_naam(voor)
                if naam:
                    uit.append((int(m.group(1)), naam, rood))
    return uit


def main():
    src, png = Path(sys.argv[1]), Path(sys.argv[2])
    schrijf = "--schrijf" in sys.argv
    beelden = []
    for stam, (titel, regio, h) in DECKS.items():
        f = next(src.glob(stam + ".pp*"), None)
        if not f:
            print("ontbreekt", stam); continue
        pres = open_pres(f)
        W, H = pres.slide_width, pres.slide_height
        opl = None
        if stam.startswith("reeks"):
            o = next(src.glob(stam + "_oplossing.pp*"), None)
            opl = open_pres(o) if o else None
        for i, slide in enumerate(pres.slides, 1):
            markers, legende, maskers = {}, {}, []
            for s in vormen(slide.shapes):
                if not s.has_text_frame or s.width is None:
                    continue
                t = s.text_frame.text.strip()
                box = dict(x=s.left / W, y=s.top / H, w=s.width / W, h=s.height / H)
                if re.fullmatch(r"\d{1,2}", t):
                    markers.setdefault(int(t), []).append(dict(x=round(box["x"] + box["w"] / 2, 4), y=round(box["y"] + box["h"] / 2, 4)))
                    continue
                regels = legende_regels(s.text_frame)
                if regels:
                    for nr, naam, rood in regels:
                        legende.setdefault(nr, (naam, rood))
                    maskers.append({k: round(v, 4) for k, v in box.items()})
            if opl and i <= len(opl.slides):
                for s in vormen(opl.slides[i - 1].shapes):
                    if s.has_text_frame and s.width is not None:
                        for nr, naam, rood in legende_regels(s.text_frame):
                            legende.setdefault(nr, (naam, rood))
            items = []
            for nr in sorted(markers):
                if nr in legende:
                    naam, rood = legende[nr]
                    for m in markers[nr][:1]:
                        items.append(dict(nr=nr, x=m["x"], y=m["y"], naam=naam, buitenExamen=rood))
            if len(items) >= 1:
                bestand = f"{stam}_s{i:03d}.jpg"
                rg = regio_van(items, regio)
                beelden.append(dict(id=f"{stam}-s{i:03d}", deck=titel, regio=rg, hoofdstuk="H1" if rg == "hoofdhals" else "H2", dia=i, bestand=bestand, ratio=round(W / H, 4), maskers=maskers if not opl else [], items=items,
                                    bron=f"{f.name} dia {i}"))
                if schrijf:
                    FIG.mkdir(parents=True, exist_ok=True)
                    Image.open(png / stam / f"s{i:03d}.png").convert("RGB").save(FIG / bestand, quality=82)
    n = sum(len(b["items"]) for b in beelden)
    print(len(beelden), "beelden,", n, "nummers,", sum(1 for b in beelden for it in b["items"] if it["buitenExamen"]), "rood")
    per = {}
    for b in beelden: per[b["deck"]] = per.get(b["deck"], 0) + 1
    print(per)
    if schrijf:
        UIT.write_text(json.dumps({"beelden": beelden}, ensure_ascii=False, indent=1), encoding="utf-8")
    else:
        for b in beelden[:: max(1, len(beelden) // 12)]:
            print(b["id"], [(it["nr"], it["naam"], it["buitenExamen"]) for it in b["items"]])


main()
