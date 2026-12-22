"""Zet de flashcards van Ontleedkunde THK om naar src/vakken/ontleedkunde-thk/inhoud/flashcards.json.

Bronnen (alleen lezen), in ../tandheelkunde/Ontleedkunde/:
  - Flashcards osteologie/bron/cards.json + jpg/          → Visible Body-screenshots: "welke structuur is aangeduid?"
  - Flashcards myologie/Deel 1–3/bron/cards.json + bron/img/ → vraag/antwoord-kaarten met beelden (kaak-, aangezichts-,
    infrahyoïdale spieren). Deel 4-12: import_myologie_html.py.
De beelden mogen op de site (toestemming van de gebruiker): osteologie → public/figs-thk-vb/, myologie → public/figs-thk-fc/.
Gebruik (vanuit anatomie-trainer/):  python -I -X utf8 scripts/thk/import_flashcards.py
"""
import json, re, shutil, sys
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "tandheelkunde" / "Ontleedkunde"
UIT = WORTEL / "src" / "vakken" / "ontleedkunde-thk" / "inhoud" / "flashcards.json"
VB = WORTEL / "public" / "figs-thk-vb"
FC = WORTEL / "public" / "figs-thk-fc"

# zelfde indeling als Flashcards osteologie/bron/osteo.py
REGIO_RULES = [
    ("Schedel", r"Schedel|Os frontale|Os parietale|Os temporale|Os occipitale|Os sphenoidale|Os ethmoidale|Maxilla|Mandibula|Os zygomaticum|Os nasale|Os lacrimale|Os palatinum|Vomer|Concha|Os hyoideum|Dentes"),
    ("Wervelkolom", r"Atlas|Axis|wervel|Vertebra|Os sacrum|Os coccygis"),
    ("Thorax", r"Sternum|Costa"),
    ("Schoudergordel", r"Clavicula|Scapula"),
    ("Hand", r"Os scaphoideum|Os lunatum|Os triquetrum|Os pisiforme|Os trapezium|Os trapezoideum|Os capitatum|Os hamatum|Metacarp|Phalanx manus"),
    ("Bovenste ledemaat", r"Humerus|Radius|Ulna"),
    ("Bekken", r"Os coxae"),
    ("Voet", r"Talus|Calcaneus|Os naviculare|Os cuboideum|Os cuneiforme|Metatars|Phalanx pedis"),
    ("Onderste ledemaat", r"Femur|Tibia|Fibula|Patella"),
]


def regio(bot: str) -> str:
    for r, rx in REGIO_RULES:
        if re.search(rx, bot):
            return r
    return "Overig"


def lees(p: Path):
    return json.loads(p.read_text(encoding="utf-8-sig"))


def main():
    kaarten = []
    VB.mkdir(parents=True, exist_ok=True)
    FC.mkdir(parents=True, exist_ok=True)

    # ---------- osteologie (Visible Body) ----------
    od = BRON / "Flashcards osteologie"
    for c in lees(od / "bron" / "cards.json"):
        jpg = c["png"].replace(".png", ".jpg")
        src = od / "jpg" / jpg
        if not src.exists():
            print("ontbreekt:", src)
            sys.exit(1)
        shutil.copy2(src, VB / jpg)
        r = regio(c["b"])
        # c["la"] = Latijnse naam zoals in de cursus; c["vb"] = de Engelse naam in Visible Body
        latijn = (c.get("la") or "").strip()
        kaarten.append({
            "id": f"os:{c['id']}",
            "deck": "osteologie",
            "hoofdstuk": "H1" if r == "Schedel" else "H2",
            "regio": "hoofdhals" if r == "Schedel" or re.search(r"\bC\d|Atlas|Axis|Os hyoideum", c["b"]) else "lichaam",
            "groep": r,
            "onder": c["b"],
            "soort": "benoemen",
            "vraag": f"Welke structuur is aangeduid? ({c['b']})",
            "antwoord": latijn or c["n"],
            "extra": [x for x in [f"Visible Body: {c['vb']}", (c.get("f") or "").strip()] if x],
            "beeldVraag": f"figs-thk-vb/{jpg}",
            "beeldAntwoord": [],
            "inCursus": bool(c["c"]),
            "bron": "Flashcards osteologie (Visible Body)",
        })

    # ---------- myologie deel 1–3 ----------
    delen = [
        ("Deel 1 kaakspieren", "m1", "Kaakspieren", "H3"),
        ("Deel 2 aangezichtsspieren", "m2", "Aangezichtsspieren", "H4"),
        ("Deel 3 infra-hyoidale spieren", "m3", "Infrahyoïdale spieren", "H4"),
    ]
    for map_, code, naam, h in delen:
        d = BRON / "Flashcards myologie" / map_
        for c in lees(d / "bron" / "cards.json"):
            def beeld(x):
                if not x:
                    return None
                src = d / "bron" / "img" / f"{x}.jpg"
                if not src.exists():
                    print("ontbreekt:", src)
                    sys.exit(1)
                doel = f"{code}_{x}.jpg"
                shutil.copy2(src, FC / doel)
                return f"figs-thk-fc/{doel}"
            kaarten.append({
                "id": f"{code}:{c['id']}",
                "deck": f"myologie-{code[1]}",
                "hoofdstuk": h,
                "regio": "hoofdhals",
                "groep": naam,
                "onder": c["s"],
                "soort": c["t"],
                "vraag": c["q"].strip(),
                "antwoord": c["a"].strip(),
                "extra": [x for x in [c.get("x", "").strip()] if x],
                "beeldVraag": beeld(c["qi"]),
                "beeldAntwoord": [b for b in (beeld(x) for x in c["ai"]) if b],
                "inCursus": True,
                "bron": f"Flashcards myologie {map_.split(' ', 2)[1]} ({c['b']})",
            })

    # deel 4-12 komen uit import_myologie_html.py: behouden
    eigen = {k["deck"] for k in kaarten}
    if UIT.exists():
        kaarten += [k for k in lees(UIT)["kaarten"] if k["deck"] not in eigen]

    ids = [k["id"] for k in kaarten]
    dubbel = {i for i in ids if ids.count(i) > 1}
    if dubbel:
        print("dubbele id's:", sorted(dubbel)[:10])
        sys.exit(1)
    UIT.write_text(json.dumps({"kaarten": kaarten}, ensure_ascii=False, indent=0), encoding="utf-8")
    per = {}
    for k in kaarten:
        per[k["deck"]] = per.get(k["deck"], 0) + 1
    print(len(kaarten), "kaarten:", per)


main()
