"""Bouwt en controleert de mondzorg-vragenbank. Gebruik: python build.py"""
import json, os, sys, importlib, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = r"C:\Users\Hussam Maiasa\Desktop\geneeskunde\tandheelkunde\Preventieve mondzorg\vragen"
SAM = r"C:\Users\Hussam Maiasa\Desktop\geneeskunde\anatomie-trainer-pmz\src\vakken\mondzorg\inhoud\samenvatting.json"

mods = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(HERE, "h*.py")))
for m in mods:
    importlib.import_module(m)

sam = json.load(open(SAM, encoding="utf-8"))
SECTIES = {s["id"] for h in sam["hoofdstukken"] for s in h["secties"]}

fouten, waarsch = [], []
ids = collections.Counter()
mcs = []


def chk_basis(d, wat):
    if "id" in d:
        ids[d["id"]] += 1
    s = d.get("sectie")
    if s not in SECTIES:
        fouten.append(f"{wat} {d.get('id')}: onbekende sectie {s}")
    if not d.get("bron"):
        fouten.append(f"{wat} {d.get('id')}: lege bron")
    if "concepten" in d:
        c = d["concepten"]
        if not (1 <= len(c) <= 2):
            fouten.append(f"{wat} {d.get('id')}: {len(c)} concepten")
        for x in c:
            if x not in C.CON:
                fouten.append(f"{wat} {d.get('id')}: onbekend concept {x}")


def chk_mc(m):
    chk_basis(m, "mc")
    o = m["opties"]
    if len(o) != 5 or sum(x["juist"] for x in o) != 1:
        fouten.append(f"mc {m['id']}: {len(o)} opties / juist={sum(x['juist'] for x in o)}")
    if len({x["tekst"].strip().lower() for x in o}) != len(o):
        fouten.append(f"mc {m['id']}: dubbele opties")
    for x in o:
        if not x["juist"] and not x.get("waarom"):
            fouten.append(f"mc {m['id']}: foute optie zonder waarom")
    mcs.append(m)


for f in C.FAM:
    chk_basis(f, "fam")
    for l in f["leden"]:
        if l["sectie"] not in SECTIES:
            fouten.append(f"fam {f['id']} lid {l['naam']}: sectie {l['sectie']}")
    names = {l["naam"] for l in f["leden"]}
    for v in f["verschillen"]:
        if v["a"] not in names or v["b"] not in names:
            fouten.append(f"fam {f['id']}: verschil {v['a']}/{v['b']} niet in leden")
    for m in f["mc"]:
        chk_mc(m)
for x in C.MIS:
    chk_basis(x, "mis")
for x in C.STEL:
    chk_basis(x, "stel")
for k in C.KET:
    chk_basis(k, "ket")
    for m in k["mc"]:
        chk_mc(m)
for o in C.OEF:
    chk_basis(o, "oef")
    for it in o["items"]:
        if it["categorie"] not in o["categorieen"]:
            fouten.append(f"oef {o['id']}: categorie {it['categorie']} onbekend")
        if it["sectie"] not in SECTIES:
            fouten.append(f"oef {o['id']}: item-sectie {it['sectie']}")
    for m in o["mc"]:
        chk_mc(m)
for e in C.EL:
    chk_basis(e, "el")
for i in C.ING:
    chk_basis(i, "ing")
allspiegel = {x["id"] for x in C.MIS + C.STEL}
for x in C.MIS + C.STEL:
    for s in x.get("spiegelVan", []):
        if s not in allspiegel:
            fouten.append(f"{x['id']}: spiegelVan {s} bestaat niet")
# bestaande ids van vragenmaker 2
andere = {}
for extra in ("z2.json", "oudexamen.json"):
    p = os.path.join(OUT, extra)
    if os.path.exists(p):
        try:
            for d in json.load(open(p, encoding="utf-8")):
                ids[d["id"]] += 1
                for c in d.get("concepten", []):
                    if c not in C.CON:
                        andere.setdefault(c, []).append(d["id"])
                for m in d.get("mc", []):
                    ids[m["id"]] += 1
                    for c in m.get("concepten", []):
                        if c not in C.CON:
                            andere.setdefault(c, []).append(m["id"])
        except Exception as ex:
            waarsch.append(f"{extra} niet leesbaar: {ex}")
for k, n in ids.items():
    if n > 1:
        fouten.append(f"dubbele id {k} ({n}x)")

langst = 0
for m in mcs:
    L = [len(x["tekst"]) for x in m["opties"]]
    j = [x["juist"] for x in m["opties"]].index(True)
    if L[j] == max(L) and L.count(max(L)) == 1:
        langst += 1
pct = 100 * langst / max(1, len(mcs))
if pct > 35:
    fouten.append(f"juiste optie de langste in {pct:.0f}% van de MC's")

os.makedirs(OUT, exist_ok=True)


def w(naam, data):
    p = os.path.join(OUT, naam)
    with open(p, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    json.load(open(p, encoding="utf-8"))


w("families.json", C.FAM)
w("misvattingen.json", {"misvattingen": C.MIS, "stellingen": C.STEL})
w("ketens.json", C.KET)
w("sorteer.json", C.OEF)
w("begrippen.json", C.EL)
w("ingredienten.json", C.ING)
w("concepten.json", sorted(C.CON.values(), key=lambda c: (int(c["hoofdstuk"][2:]), c["slug"])))

alle = C.FAM + C.MIS + C.STEL + C.KET + C.OEF + C.EL + C.ING + mcs
tc = [x for x in alle if x.get("teControleren")]
print("modules:", mods)
print(f"families {len(C.FAM)}, misvattingen {len(C.MIS)}, stellingen {len(C.STEL)}, ketens {len(C.KET)}, "
      f"oefeningen {len(C.OEF)}, begrippen {len(C.EL)}, ingredienten {len(C.ING)}, concepten {len(C.CON)}, MC {len(mcs)}")
print(f"juiste optie langste: {langst}/{len(mcs)} = {pct:.0f}%")
print("teControleren:", len(tc))
for x in tc:
    print("  ", x["id"], "-", x.get("twijfel", ""))
per = collections.Counter(x.get("hoofdstuk") for x in alle)
print("per hoofdstuk:", dict(sorted(per.items(), key=lambda kv: int(kv[0][2:]))))
gebruikt = {c for x in alle for c in x.get("concepten", [])}
print("ongebruikte concepten:", sorted(set(C.CON) - gebruikt))
for c, w_ in sorted(andere.items()):
    print("CONCEPT UIT Z2/OUDEXAMEN ONTBREEKT:", c, len(w_), w_[:3])
for x in waarsch:
    print("WAARSCH", x)
print(f"FOUTEN ({len(fouten)}):")
for x in fouten:
    print("  ", x)
