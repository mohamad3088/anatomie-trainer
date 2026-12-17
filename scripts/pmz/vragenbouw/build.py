"""Bouwt z2.json en oudexamen.json en controleert ze."""
import glob
import importlib
import json
import os
import random
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
ROOT = "C:/Users/Hussam Maiasa/Desktop/geneeskunde"
SAM = ROOT + "/anatomie-trainer-pmz/src/vakken/mondzorg/inhoud/samenvatting.json"
UIT = ROOT + "/tandheelkunde/Preventieve mondzorg/vragen"
EX = os.path.join(os.path.dirname(HIER), "ex.json")

sam = json.load(open(SAM, encoding="utf8"))
SECTIES = {}
for h in sam["hoofdstukken"]:
    for s in h["secties"]:
        SECTIES[s["id"]] = (h["id"], s["titel"])

fouten = []


def hoofdstuk(sectie):
    return SECTIES[sectie][0]


def bron(sectie):
    h, t = SECTIES[sectie]
    return f"{h.replace('PM', 'H')} · {t}"


MAP = {"tandpasta": "tandpasta-additieven", "cariestrends": "cariesmeting", "fluoridezouten": "fluoride-tandpasta",
       "kindertandpasta": "fluoride-advies", "mondspoeling": "mondspoelingen", "gevoelige-tanden": "dentinegevoeligheid",
       "interdentale-reiniging": "interdentaal", "sealing-infiltratie": "infiltratie", "poetsen-voor-of-na-eten": "fluoride-advies",
       "poetsen-voor-na-eten": "fluoride-advies", "fluoride-concentratie": "fluoride-tandpasta", "tandsteen": "tandpasta-additieven",
       "mondhygiene-geschiedenis": "miswak", "orthodontie": "orthodontie-preventie", "chx-lak-fluoridelak": "chloorhexidine",
       "hoge-concentratie-fluoride": "fluoride-hoog", "motivational-interviewing": "motiverende-gespreksvoering",
       "bevoegdheden": "beroep-erkenning", "volksgezondheid-domeinen": "volksgezondheid"}
CONC = {x["slug"] for x in json.load(open(ROOT + "/tandheelkunde/Preventieve mondzorg/vragen/concepten.json", encoding="utf8"))}
NIEUW = set()


def conc(lst):
    uit = []
    for c in lst:
        c = MAP.get(c, c)
        if c not in CONC:
            NIEUW.add(c)
        if c not in uit:
            uit.append(c)
    return uit


def mc_af(d):
    if d["sectie"] not in SECTIES:
        fouten.append(f"onbekende sectie {d['sectie']} in {d['id']}")
        return None
    opties = [{"tekst": d["_juist"], "juist": True}] + [
        {"tekst": t, "juist": False, "waarom": w} for t, w in d["_fouten"]
    ]
    random.Random(d["id"]).shuffle(opties)
    uit = {
        "id": d["id"],
        "vraag": d["vraag"],
        "opties": opties,
        "uitleg": d["uitleg"],
        "sectie": d["sectie"],
        "bron": bron(d["sectie"]),
        "concepten": conc(d["concepten"]),
        "hoofdstuk": hoofdstuk(d["sectie"]),
    }
    if d.get("teControleren"):
        uit["teControleren"] = True
        uit["twijfel"] = d["twijfel"]
    return uit


def open_af(d, hfd=None):
    if d["sectie"] not in SECTIES:
        fouten.append(f"onbekende sectie {d['sectie']} in {d['id']}")
        return None
    uit = {
        "id": d["id"],
        "vraag": d["vraag"],
        "model": d["model"],
        "checklist": d["checklist"],
        "sectie": d["sectie"],
        "bron": bron(d["sectie"]),
        "concepten": conc(d["concepten"]),
        "hoofdstuk": hfd or hoofdstuk(d["sectie"]),
    }
    if d.get("teControleren"):
        uit["teControleren"] = True
        uit["twijfel"] = d["twijfel"]
    return uit


# --- z2 ---
import z2  # noqa: E402

z2_items = [open_af(d) for d in z2.OPEN] + [mc_af(d) for d in z2.MC]

# --- oude examens ---
exmeta = {v["id"]: v for v in json.load(open(EX, encoding="utf8"))["vragen"]}
ex_items = []
for f in sorted(glob.glob(os.path.join(HIER, "ex_*.py"))):
    mod = importlib.import_module(os.path.basename(f)[:-3])
    for d in mod.EX:
        exid = d["id"][3:]
        meta = exmeta[exid]
        uit = open_af(d, meta["hoofdstuk"])
        if uit is None:
            continue
        uit["soort"] = meta["type"]
        uit["zittingen"] = meta["zittingen"]
        uit["onderwerp"] = meta["onderwerp"]
        uit["nietMeerGedoceerd"] = bool(meta["nietMeerGedoceerd"])
        uit["mc"] = [x for x in (mc_af(m) for m in d["_mc"]) if x]
        if uit["nietMeerGedoceerd"] and uit["mc"]:
            fouten.append(f"{exid}: niet meer gedoceerd maar met MC")
        if not uit["nietMeerGedoceerd"] and not (2 <= len(uit["mc"]) <= 4):
            fouten.append(f"{exid}: {len(uit['mc'])} MC")
        ex_items.append(uit)
ex_items.sort(key=lambda x: int(x["id"][5:]))

# --- controles ---
alle_mc = [x for x in z2_items if x and "opties" in x] + [m for e in ex_items for m in e["mc"]]
ANDERE = set()
for f in glob.glob(UIT + "/*.json"):
    if os.path.basename(f) in ("z2.json", "oudexamen.json", "concepten.json"):
        continue
    def _ids(o):
        if isinstance(o, dict):
            if isinstance(o.get("id"), str):
                ANDERE.add(o["id"])
            for v in o.values():
                _ids(v)
        elif isinstance(o, list):
            for v in o:
                _ids(v)
    _ids(json.load(open(f, encoding="utf8")))
ids = [x["id"] for x in z2_items if x] + [e["id"] for e in ex_items] + [m["id"] for e in ex_items for m in e["mc"]]
dub = {i for i in ids if ids.count(i) > 1}
botsing = set(ids) & ANDERE
if botsing:
    fouten.append(f"id-botsing met andere bestanden: {sorted(botsing)[:20]}")
if dub:
    fouten.append(f"dubbele id's: {sorted(dub)}")
langst = 0
for m in alle_mc:
    o = m["opties"]
    if len(o) != 5 or sum(x["juist"] for x in o) != 1:
        fouten.append(f"{m['id']}: opties/juist fout")
    if len({x["tekst"].strip().lower() for x in o}) != 5:
        fouten.append(f"{m['id']}: dubbele opties")
    j = next(x for x in o if x["juist"])
    if all(len(j["tekst"]) > len(x["tekst"]) for x in o if not x["juist"]):
        langst += 1
    if not (1 <= len(m["concepten"]) <= 2):
        fouten.append(f"{m['id']}: concepten")
for e in [x for x in z2_items if x and "model" in x] + ex_items:
    for c in e["checklist"]:
        if c["gewicht"] not in (1, 2, 3):
            fouten.append(f"{e['id']}: gewicht")
pct = 100 * langst / max(1, len(alle_mc))
ontbrekend = sorted(set(exmeta) - {e["id"][3:] for e in ex_items}, key=lambda s: int(s[2:]))

os.makedirs(UIT, exist_ok=True)
if not fouten:
    json.dump(z2_items, open(UIT + "/z2.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    if ex_items:
        json.dump(ex_items, open(UIT + "/oudexamen.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    for p in ("/z2.json", "/oudexamen.json"):
        if os.path.exists(UIT + p):
            json.load(open(UIT + p, encoding="utf8"))
print("FOUTEN:", *fouten, sep="\n  ") if fouten else print("geen fouten, geschreven")
nz = sum(1 for x in z2_items if x and "model" in x)
print(f"z2 open {nz}, z2 mc {len(z2_items) - nz}, ex {len(ex_items)}, ex-mc {sum(len(e['mc']) for e in ex_items)}")
print(f"juist langste: {langst}/{len(alle_mc)} = {pct:.0f}%")
print("concepten niet in concepten.json:", sorted(NIEUW))
print("ontbrekende ex:", len(ontbrekend), ontbrekend[:12])
if "-v" in sys.argv:
    for m in alle_mc:
        o = m["opties"]
        j = next(x for x in o if x["juist"])
        if all(len(j["tekst"]) > len(x["tekst"]) for x in o if not x["juist"]):
            print("  langst:", m["id"], len(j["tekst"]), max(len(x["tekst"]) for x in o if not x["juist"]))
