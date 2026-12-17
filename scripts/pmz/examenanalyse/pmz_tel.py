import sys, json, os
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pmz_data import ZITTINGEN, V, NAMEN

def jaar(z):  # "19-20r3" -> "2019-2020"
    a = z[:5]
    j1, j2 = a.split("-")
    return f"20{j1}-20{j2}"

def jaarkey(z):
    return int(z[:2])

out = sys.argv[1]
fouten = []
ids = set()
for r in V:
    if r[0] in ids: fouten.append("dubbel id " + r[0])
    ids.add(r[0])
    for z in r[3]:
        if z not in ZITTINGEN: fouten.append(f"{r[0]}: onbekende zitting {z}")
    if len(set(r[3])) != len(r[3]): fouten.append(f"{r[0]}: dubbele zitting")
    if r[6] not in NAMEN: fouten.append(f"{r[0]}: onbekend onderwerp {r[6]}")
ongebruikt = [z for z in ZITTINGEN if not any(z in r[3] for r in V)]
if ongebruikt: fouten.append("zittingen zonder vraag: " + ", ".join(ongebruikt))

L = []
p = L.append
p(f"FOUTEN: {fouten}")
p(f"vragen (ids): {len(V)}; open: {sum(r[2]=='open' for r in V)}; begrip: {sum(r[2]=='begrip' for r in V)}")
p(f"niet meer gedoceerd: {sum(r[7] for r in V)} ids: {[r[0] for r in V if r[7]]}")
voork = sum(len(r[3]) for r in V)
p(f"vraag-voorkomens totaal: {voork}; zittingen: {len(ZITTINGEN)}; academiejaren: {len(set(jaar(z) for z in ZITTINGEN))}")

# onderwerpen
ow = defaultdict(lambda: {"z": set(), "ids": []})
for r in V:
    ow[r[6]]["z"].update(r[3]); ow[r[6]]["ids"].append(r[0])
rows = []
for s, d in ow.items():
    zs = d["z"]
    laatste = max(zs, key=jaarkey)
    rows.append({"slug": s, "naam": NAMEN[s], "aantal": len(zs),
                 "aantalJaren": len(set(jaar(z) for z in zs)),
                 "sinds2019": sum(1 for z in zs if jaarkey(z) >= 19),
                 "laatsteJaar": jaar(laatste), "ids": d["ids"],
                 "nietMeerGedoceerd": all(r[7] for r in V if r[6] == s)})
rows.sort(key=lambda x: (-x["aantal"], -int(x["laatsteJaar"][:4]), x["slug"]))
p(f"onderwerpen: {len(rows)}")
p("\n| # | Onderwerp (slug) | Zittingen | Jaren | Sinds 2019-20 | Laatst | Vragen |\n|---|---|---|---|---|---|---|")
for i, x in enumerate(rows, 1):
    ng = " *(niet meer gedoceerd)*" if x["nietMeerGedoceerd"] else ""
    p(f"| {i} | {x['naam']} (`{x['slug']}`){ng} | {x['aantal']} | {x['aantalJaren']} | {x['sinds2019']} | {x['laatsteJaar']} | {', '.join(x['ids'])} |")

# per hoofdstuk
hs = defaultdict(lambda: {"ids": 0, "voork": 0, "recent": 0})
for r in V:
    h = r[4]
    hs[h]["ids"] += 1; hs[h]["voork"] += len(r[3])
    hs[h]["recent"] += sum(1 for z in r[3] if jaarkey(z) >= 19)
rec_tot = sum(v["recent"] for v in hs.values())
p("\n| Hoofdstuk | Vragen (ids) | Voorkomens | % voorkomens | Voorkomens sinds 2019-20 | % sinds 2019-20 |\n|---|---|---|---|---|---|")
order = [f"PM{i}" for i in range(0, 14)] + ["-"]
for h in order:
    if h not in hs: p(f"| {h} | 0 | 0 | 0 % | 0 | 0 % |"); continue
    v = hs[h]
    p(f"| {h} | {v['ids']} | {v['voork']} | {100*v['voork']/voork:.1f} % | {v['recent']} | {100*v['recent']/rec_tot:.1f} % |")

# proefexamengewichten: 50 % oude examens (voorkomens, enkel gedoceerd), 50 % lesuren (H0-lessentabel)
les = {"PM1":1,"PM2":0.5,"PM3":0.5,"PM4":1,"PM5":1,"PM6":2,"PM7":2,"PM8":0.5,"PM9":0.5,"PM10":1,"PM11":0.5,"PM12":0.5,"PM13":1}
ged = {h: hs[h]["voork"] if h in hs else 0 for h in les}
gt = sum(ged.values()); lt = sum(les.values())
w = {h: 0.5*ged[h]/gt + 0.5*les[h]/lt for h in les}
N = 20
raw = {h: w[h]*N for h in les}
base = {h: int(raw[h]) for h in les}
rest = N - sum(base.values())
for h in sorted(les, key=lambda h: -(raw[h]-base[h]))[:rest]: base[h] += 1
p(f"\nproefexamen ({N} vragen): oude-examenaandeel enkel gedoceerd = {gt} voorkomens; lessen = {lt}")
p("| Hoofdstuk | Aandeel oude examens | Aandeel lessen | Gewicht (50/50) | Vragen op 20 |\n|---|---|---|---|---|")
for h in les:
    p(f"| {h} | {100*ged[h]/gt:.1f} % | {100*les[h]/lt:.1f} % | {100*w[h]:.1f} % | {base[h]} |")
p(f"som: {sum(base.values())}")

# niveau
nv = Counter(); nvi = Counter()
for r in V:
    if r[7]: continue
    nv[r[8]] += len(r[3]); nvi[r[8]] += 1
tot = sum(nv.values())
p("\n| Niveau | Vragen (ids) | Voorkomens | % |\n|---|---|---|---|")
for k in "ABCD": p(f"| {k} | {nvi[k]} | {nv[k]} | {100*nv[k]/tot:.1f} % |")

# type per periode
for lab, f in [("alle", lambda z: True), ("sinds 2019-20", lambda z: jaarkey(z) >= 19), ("voor 2019-20", lambda z: jaarkey(z) < 19)]:
    o = sum(1 for r in V for z in r[3] if r[2]=="open" and f(z)); b = sum(1 for r in V for z in r[3] if r[2]=="begrip" and f(z))
    p(f"type {lab}: open {o}, begrip {b}")

# per jaar aantal zittingen
pj = Counter(jaar(z) for z in ZITTINGEN)
p("zittingen per jaar: " + ", ".join(f"{k}: {v}" for k, v in sorted(pj.items(), reverse=True)))

# JSON
js = {"vragen": [{"id": r[0], "kort": r[1], "type": r[2], "zittingen": r[3], "hoofdstuk": r[4],
                  "sectieKop": r[5], "onderwerp": r[6], "nietMeerGedoceerd": r[7], "niveau": r[8],
                  **({"teControleren": r[9]} if r[9] else {})} for r in V],
      "onderwerpen": [{"slug": x["slug"], "naam": x["naam"], "aantal": x["aantal"],
                       "aantalJaren": x["aantalJaren"], "laatsteJaar": x["laatsteJaar"],
                       **({"nietMeerGedoceerd": True} if x["nietMeerGedoceerd"] else {})} for x in rows]}
open(os.path.join(out, "pmz_blok.json"), "w", encoding="utf8").write(json.dumps(js, ensure_ascii=False, indent=1))
open(os.path.join(out, "pmz_tabellen.md"), "w", encoding="utf8").write("\n".join(L))
print("\n".join(L))
