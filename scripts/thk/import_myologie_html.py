"""Voegt de myologie-flashcards deel 4-12 toe aan src/vakken/ontleedkunde-thk/inhoud/flashcards.json.

Bron (alleen lezen): de zip van de gebruiker met "Myologie <nr> <naam> flashcards.html" (elk met const DATA en const IMG,
beelden als base64). Deel 1-3 staan er al via import_flashcards.py en worden hier alleen vergeleken, niet gewijzigd.
Identieke beelden (zelfde inhoud onder een andere naam) worden een keer bewaard in public/figs-thk-fc/.
Gebruik (vanuit anatomie-trainer/):  python -I -X utf8 scripts/thk/import_myologie_html.py "<pad naar zip>"
"""
import base64, hashlib, json, re, sys, zipfile
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
UIT = WORTEL / "src" / "vakken" / "ontleedkunde-thk" / "inhoud" / "flashcards.json"
FC = WORTEL / "public" / "figs-thk-fc"
DEEL = {4: "H4", 5: "H4", 6: "H5", 7: "H5", 8: "H5", 9: "H5", 10: "H5", 11: "H5", 12: "H5"}


def json_na(tekst: str, naam: str):
    m = re.search(rf"const {naam}\s*=\s*", tekst)
    return json.JSONDecoder().raw_decode(tekst, m.end())[0]


def main():
    alles = json.loads(UIT.read_text(encoding="utf-8"))["kaarten"]
    oud = {k["id"]: k for k in alles}
    nieuw, bestanden = [], {}
    with zipfile.ZipFile(sys.argv[1]) as z:
        delen = {int(re.match(r"Myologie (\d+) ", n).group(1)): z.read(n).decode("utf-8") for n in z.namelist() if n.endswith(".html")}
    for nr in sorted(delen):
        data = json_na(delen[nr], "DATA")
        if nr not in DEEL:
            anders = [c["id"] for c in data if (o := oud.get(f"m{nr}:{c['id']}")) is None or (o["vraag"], o["antwoord"]) != (c["q"].strip(), c["a"].strip())]
            print(f"deel {nr}: {len(data)} kaarten, {len(anders)} verschillen met de site")
            continue
        img, doel = json_na(delen[nr], "IMG"), {}
        per_hash = {}
        for naam, uri in img.items():
            assert re.fullmatch(r"[\w-]+", naam) and uri.startswith("data:image/jpeg;base64,"), naam
            b = base64.b64decode(uri.split(",", 1)[1])
            bestand = per_hash.setdefault(hashlib.sha256(b).hexdigest(), f"m{nr}_{naam}.jpg")
            bestanden[bestand] = b if bestand not in bestanden else bestanden[bestand]
            doel[naam] = f"figs-thk-fc/{bestand}"
        for c in data:
            # "Extra uit Toledo-opname (niet in de les)" of zo gemarkeerd in de toelichting
            buiten = "niet in de les" in c["s"] or "niet uitgelegd in de les" in c["x"].lower()
            nieuw.append({
                "id": f"m{nr}:{c['id']}", "deck": f"myologie-{nr}", "hoofdstuk": DEEL[nr],
                "regio": "hoofdhals" if nr <= 5 else "lichaam",
                "groep": c["s"], "onder": c["s"], "soort": c["t"],
                "vraag": c["q"].strip(), "antwoord": c["a"].strip(), "extra": [c["x"].strip()] if c["x"].strip() else [],
                "beeldVraag": doel[c["qi"]] if c["qi"] else None, "beeldAntwoord": [doel[x] for x in c["ai"]],
                "inCursus": not buiten, "bron": f"Flashcards myologie {nr} ({c['b']})",
            })
        print(f"deel {nr}: {len(data)} kaarten, {len(per_hash)} beelden")
    kaarten = [k for k in alles if not re.fullmatch(r"myologie-(4|5|6|7|8|9|10|11|12)", k["deck"])] + nieuw
    assert len({k["id"] for k in kaarten}) == len(kaarten), "dubbele id's"
    for naam, b in bestanden.items():
        (FC / naam).write_bytes(b)
    UIT.write_text(json.dumps({"kaarten": kaarten}, ensure_ascii=False, indent=0), encoding="utf-8")
    print(len(kaarten), "kaarten,", len(nieuw), "uit deel 4-12,", sum(not k["inCursus"] for k in nieuw), "niet in de les")


main()
