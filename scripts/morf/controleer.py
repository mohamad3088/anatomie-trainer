"""Eindcontrole beeldbank (beelden.json) en tekeningen.json voor Morfologie der tanden."""
import collections, json, os, sys
from PIL import Image
SITE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
INH = os.path.join(SITE, "src", "vakken", "morfologie", "inhoud")
PUB = os.path.join(SITE, "public", "figs-morf")
fout = []
B = json.load(open(os.path.join(INH, "beelden.json"), encoding="utf-8"))
TYPES = [f"t{q}{n}" for q, m in ((1, 7), (4, 7), (5, 5), (8, 5)) for n in range(1, m + 1)]
ids = set()
def rel(d, waar):
    for k in ("x", "y", "w", "h"):
        if k in d and not (0 <= d[k] <= 1): fout.append(f"{waar}: {k}={d[k]} buiten 0-1")
    if "w" in d and d["x"] + d["w"] > 1.0001: fout.append(f"{waar}: x+w>1")
    if "h" in d and d["y"] + d["h"] > 1.0001: fout.append(f"{waar}: y+h>1")
for b in B:
    w = b["id"]
    if w in ids: fout.append(f"dubbel id {w}")
    ids.add(w)
    p = os.path.join(PUB, b["bestand"])
    if not os.path.exists(p): fout.append(f"{w}: bestand ontbreekt"); continue
    im = Image.open(p)
    if im.size != (b["breedte"], b["hoogte"]): fout.append(f"{w}: afmetingen {im.size}")
    if max(im.size) > 1200: fout.append(f"{w}: >1200 px")
    if b["tand"] not in TYPES: fout.append(f"{w}: tand {b['tand']}")
    q, n = divmod(b["fdi"], 10)
    if b["tand"] != f"t{ {1:1,2:1,3:4,4:4,5:5,6:5,7:8,8:8}[q]}{n}".replace(" ", ""): fout.append(f"{w}: fdi/tand")
    if b["fdi"] in (18, 28, 38, 48): fout.append(f"{w}: wijsheidstand")
    for i, pa in enumerate(b["panelen"]):
        rel(pa, f"{w} paneel {i}")
        if "mesiaal" in pa and pa["aanzicht"] not in ("V", "L", "O"): fout.append(f"{w}: mesiaal bij {pa['aanzicht']}")
    for i, m in enumerate(b.get("maskers", [])): rel(m, f"{w} masker {i}")
    if b.get("maskers") and b["spiegelbaar"]: fout.append(f"{w}: spiegelbaar met maskers")
    if b["antwoordBron"] not in ("les", "dia", "proefexamen", "zelf"): fout.append(f"{w}: antwoordBron")
    if b["antwoordBron"] == "zelf" and not (b.get("teControleren") and b.get("uitleg")): fout.append(f"{w}: zelf zonder uitleg/teControleren")
    if b["moeilijkheid"] not in (1, 2, 3): fout.append(f"{w}: moeilijkheid")
    if b["aanzichten"] != [p["aanzicht"] for p in b["panelen"]]: fout.append(f"{w}: aanzichten")
bestanden = collections.Counter(b["bestand"] for b in B)
fout += [f"bestand dubbel gebruikt {k}" for k, v in bestanden.items() if v > 1]
per = collections.Counter(b["tand"] for b in B)
for t in TYPES:
    if per[t] < 4: fout.append(f"type {t}: maar {per[t]} beelden")
T = json.load(open(os.path.join(INH, "tekeningen.json"), encoding="utf-8"))
verwacht = {f"t{n}" for n in (11, 12, 13, 14, 15, 16, 17, 41, 42, 43, 44, 45, 46, 47)}
if {t["tand"] for t in T} != verwacht: fout.append("tekeningen: niet alle TOL_11-47")
for t in T:
    p = os.path.join(PUB, "fig", t["bestand"])
    if not os.path.exists(p): fout.append(f"{t['bestand']} ontbreekt in public/figs-morf/fig"); continue
    if Image.open(p).size != (t["breedte"], t["hoogte"]): fout.append(f"{t['bestand']}: afmetingen")
    if sorted(k["aanzicht"] for k in t["kaders"]) != ["L", "M", "O", "V"]: fout.append(f"{t['bestand']}: kaders")
    for k in t["kaders"]: rel(k, t["bestand"] + " kader")
    for g in t.get("grens", []): rel(g, t["bestand"] + " grens")
    if not 4 <= len(t["punten"]) <= 8: fout.append(f"{t['bestand']}: {len(t['punten'])} punten")
    for pt in t["punten"]:
        rel(pt, t["bestand"] + " punt " + pt["id"])
        k = next(k for k in t["kaders"] if k["aanzicht"] == pt["aanzicht"])
        if not (k["x"] - .01 <= pt["x"] <= k["x"] + k["w"] + .01 and k["y"] - .01 <= pt["y"] <= k["y"] + k["h"] + .01):
            fout.append(f"{t['bestand']}: punt {pt['id']} buiten kader {pt['aanzicht']}")
print("beelden:", len(B))
print("per type:", dict(sorted(per.items())))
print("per antwoordBron:", dict(collections.Counter(b["antwoordBron"] for b in B)))
print("per soort:", dict(collections.Counter(b["soort"] for b in B)))
print("per moeilijkheid:", dict(collections.Counter(b["moeilijkheid"] for b in B)))
print("teControleren:", [b["id"] for b in B if b.get("teControleren")])
print("tekeningen:", len(T), "punten:", sum(len(t["punten"]) for t in T))
print("FOUTEN:" if fout else "GEEN FOUTEN", *fout, sep="\n")
