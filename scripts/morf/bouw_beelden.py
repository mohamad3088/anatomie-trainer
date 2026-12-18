"""Bouwt de beeldbank: uitsneden in public/figs-morf/beeld/ en src/vakken/morfologie/inhoud/beelden.json.

Gebruik: python -I bouw_beelden.py [scratchmap-voor-voorbeelden] [--alleen <id-prefix>]
De specificatie staat in beelden_spec.py. Een voorbeeldversie (zwarte maskers, panelen in rood,
mesiale kant in groen) komt in de scratchmap, nooit in public/.
"""
from __future__ import annotations

import json
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beeldlib as bl  # noqa: E402
from beelden_spec import SPEC  # noqa: E402

UIT_IMG = os.path.join(bl.SITE, "public", "figs-morf", "beeld")
UIT_JSON = os.path.join(bl.SITE, "src", "vakken", "morfologie", "inhoud", "beelden.json")
GAP, RAND = 14, 14


def compose(item):
    stukken = [bl.snij(p["bron"], p.get("crop")) for p in item["panelen"]]
    for i, p in enumerate(item["panelen"]):
        if p.get("draai"):
            stukken[i] = stukken[i].rotate(p["draai"], expand=True)
    bg = tuple(item.get("achtergrond", (24, 24, 24)))
    n = len(stukken)
    W = sum(s.size[0] for s in stukken) + GAP * (n - 1) + 2 * RAND
    H = max(s.size[1] for s in stukken) + 2 * RAND
    doel = item.get("max", 1200 if n > 1 else 900)
    sch = min(item.get("maxschaal", 2.0), doel / W, doel / H, 1200 / W, 1200 / H)
    W2, H2 = round(W * sch), round(H * sch)
    canvas = Image.new("RGB", (W2, H2), bg)
    panelen = []
    x = RAND * sch
    for p, s in zip(item["panelen"], stukken):
        w, h = round(s.size[0] * sch), round(s.size[1] * sch)
        y = (H2 - h) / 2
        canvas.paste(s.resize((w, h), Image.LANCZOS), (round(x), round(y)))
        pan = {"aanzicht": p["aanzicht"], "x": round(x / W2, 4), "y": round(y / H2, 4),
               "w": round(w / W2, 4), "h": round(h / H2, 4)}
        mes = p.get("mesiaal", "auto")
        if mes == "auto":
            mes = bl.mesiaal(item["fdi"], p["aanzicht"])
        if mes and p["aanzicht"] in ("V", "L", "O"):
            pan["mesiaal"] = mes
        panelen.append(pan)
        x += w + GAP * sch
    return canvas, panelen


def voorbeeld(canvas, item, panelen, map_):
    im = canvas.copy()
    d = ImageDraw.Draw(im)
    W, H = im.size
    for p in panelen:
        x0, y0, x1, y1 = p["x"] * W, p["y"] * H, (p["x"] + p["w"]) * W, (p["y"] + p["h"]) * H
        d.rectangle((x0, y0, x1, y1), outline=(255, 0, 0), width=2)
        d.text((x0 + 4, y0 + 4), p["aanzicht"], fill=(255, 60, 60))
        m = p.get("mesiaal")
        if m == "links":
            d.rectangle((x0, y0, x0 + 6, y1), fill=(0, 220, 0))
        elif m == "rechts":
            d.rectangle((x1 - 6, y0, x1, y1), fill=(0, 220, 0))
        elif m == "boven":
            d.rectangle((x0, y0, x1, y0 + 6), fill=(0, 220, 0))
        elif m == "onder":
            d.rectangle((x0, y1 - 6, x1, y1), fill=(0, 220, 0))
    for mk in item.get("maskers", []):
        d.rectangle((mk["x"] * W, mk["y"] * H, (mk["x"] + mk["w"]) * W, (mk["y"] + mk["h"]) * H), fill=(0, 0, 0))
    d.text((6, H - 14), f'{item["id"]}  fdi {item["fdi"]}', fill=(255, 255, 0))
    im.save(os.path.join(map_, item["bestand"].replace("beeld/", "")))


def main():
    scratch = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else None
    alleen = sys.argv[sys.argv.index("--alleen") + 1] if "--alleen" in sys.argv else None
    os.makedirs(UIT_IMG, exist_ok=True)
    if scratch:
        os.makedirs(scratch, exist_ok=True)
    uit = []
    ids = set()
    for item in SPEC:
        assert item["id"] not in ids, item["id"]
        ids.add(item["id"])
        pad = os.path.join(bl.SITE, "public", "figs-morf", item["bestand"])
        if alleen and not item["id"].startswith(alleen):
            continue
        canvas, panelen = compose(item)
        canvas.save(pad, "JPEG", quality=85)
        if scratch:
            voorbeeld(canvas, item, panelen, scratch)
        w, h = Image.open(pad).size
        rec = {
            "id": item["id"], "bestand": item["bestand"], "breedte": w, "hoogte": h,
            "tand": item["tand"], "fdi": item["fdi"],
            "aanzichten": [p["aanzicht"] for p in panelen],
            "panelen": panelen, "soort": item["soort"],
        }
        if item.get("maskers"):
            rec["maskers"] = item["maskers"]
        rec["spiegelbaar"] = item.get("spiegelbaar", not item.get("maskers"))
        rec["antwoordBron"] = item["antwoordBron"]
        if item.get("uitleg"):
            rec["uitleg"] = item["uitleg"]
        rec["bron"] = item["bron"]
        rec["moeilijkheid"] = item["moeilijkheid"]
        if item.get("teControleren"):
            rec["teControleren"] = True
        uit.append(rec)
    if alleen:
        print("alleen voorbeelden gemaakt:", len(uit))
        return
    with open(UIT_JSON, "w", encoding="utf-8") as f:
        json.dump(uit, f, ensure_ascii=False, indent=1)
    print("beelden:", len(uit))


if __name__ == "__main__":
    main()
