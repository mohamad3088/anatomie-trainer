import json, os, re, collections
D = r"C:\Users\Hussam Maiasa\Desktop\geneeskunde\anatomie-trainer-morf\src\vakken\morfologie\inhoud"
FIG = r"C:\Users\Hussam Maiasa\Desktop\geneeskunde\tandheelkunde\Morfologie der tanden\_bron_samenvatting\figuren"
T = json.load(open(os.path.join(D, "tanden.json"), encoding="utf-8"))
K = json.load(open(os.path.join(D, "kenmerken.json"), encoding="utf-8"))
R = json.load(open(os.path.join(D, "regels.json"), encoding="utf-8"))
fout = []
ids = {t["id"] for t in T}
REC = {t["id"]: t for t in T}
regelids = {r["id"] for r in R}
kolids = {k["id"] for k in K["kolommen"]}
figs = set(os.listdir(FIG))
assert len(T) == 26, len(T)
for t in T:
    if t["id"] != f"t{t['fdi']}": fout.append(("id", t["id"]))
    for x in t["verwar"] + [t.get("opvolger"), t.get("voorganger")] + [v["met"] for v in t.get("vergelijk", [])]:
        if x and x not in ids: fout.append(("onbekend id", t["id"], x))
    if not t.get("kort") and not (3 <= len(t["argumenten"]) <= 5): fout.append(("argumenten", t["id"], len(t["argumenten"])))
    for k in t["kenmerken"]:
        if k.get("regel") and k["regel"] not in regelids: fout.append(("regel", t["id"], k["regel"]))
    for f in ([t["tekening"]] if t.get("tekening") else []) + t.get("figuren", []):
        if f not in figs: fout.append(("figuur", t["id"], f))
    if t["gebit"] == "melk" and not t.get("opvolger"): fout.append(("opvolger ontbreekt", t["id"]))
    if t["groep"] == "molaar" and t.get("voorganger"): fout.append(("molaar met voorganger", t["id"]))
    # vergelijk wederzijds
    for v in t.get("vergelijk", []):
        andere = REC[v["met"]]
        terug = [w for w in andere.get("vergelijk", []) if w["met"] == t["id"]]
        if not terug: fout.append(("vergelijk niet gespiegeld", t["id"], v["met"]))
        elif [(r["deze"], r["ander"]) for r in v["verschillen"]] != [(r["ander"], r["deze"]) for r in terug[0]["verschillen"]]:
            fout.append(("vergelijk spiegel klopt niet", t["id"], v["met"]))
# opvolger/voorganger consistent
for t in T:
    if t.get("opvolger") and REC[t["opvolger"]].get("voorganger") != t["id"]: fout.append(("opvolger/voorganger", t["id"]))
# kenmerken
gebruikt = collections.Counter(c["kolom"] for c in K["cellen"])
for k in K["kolommen"]:
    if gebruikt[k["id"]] < 2: fout.append(("kolom met <2 cellen", k["id"], gebruikt[k["id"]]))
    if "{w}" not in k["zin"] or "{w}" not in k["vraag"]: fout.append(("{w}", k["id"]))
paar = collections.Counter((c["tand"], c["kolom"]) for c in K["cellen"])
for p, n in paar.items():
    if n > 1: fout.append(("dubbele cel", p))
for c in K["cellen"]:
    if c["tand"] not in ids: fout.append(("cel tand", c))
    if c["kolom"] not in kolids: fout.append(("cel kolom", c))
    if c["kolom"] == "aantalCuspides" and str(REC[c["tand"]]["cuspides"]) != c["waarde"]: fout.append(("cuspides", c))
    if c["kolom"] == "aantalWortels" and str(REC[c["tand"]]["wortels"]) != c["waarde"]: fout.append(("wortels", c))
    if REC[c["tand"]].get("kort"): fout.append(("cel bij kort", c))
for r in R:
    if r.get("kolom") and r["kolom"] not in kolids: fout.append(("regel kolom", r["id"]))
    for u in r["uitzonderingen"]:
        for x in u["tanden"]:
            if x not in ids: fout.append(("regel tand", r["id"], x))
# uitzondering-cellen horen bij een regel-uitzondering
uitz = {(x, r["kolom"]) for r in R if r.get("kolom") for u in r["uitzonderingen"] for x in u["tanden"]}
for c in K["cellen"]:
    if c.get("uitzondering") and (c["tand"], c["kolom"] if c["kolom"] != "topVCuspide" else "mesialeArm") not in uitz: fout.append(("uitzondering zonder regel", c["tand"], c["kolom"]))
for (x, kol) in uitz:
    cel = [c for c in K["cellen"] if c["tand"] == x and c["kolom"] == kol]
    if cel and not cel[0].get("uitzondering"): fout.append(("regel-uitzondering niet gemarkeerd", x, kol))
print("FOUTEN:", len(fout))
for f in fout: print(" ", f)
print("tanden", len(T), "kenmerken", sum(len(t["kenmerken"]) for t in T), "kolommen", len(K["kolommen"]), "cellen", len(K["cellen"]), "regels", len(R))
print("vergelijkrijen", sum(len(v["verschillen"]) for t in T for v in t.get("vergelijk", [])))
print("teControleren tanden:", [(t["id"], t.get("twijfel")) for t in T if t.get("teControleren")])
print("teControleren cellen:", [(c["tand"], c["kolom"]) for c in K["cellen"] if c.get("teControleren")])
for k in K["kolommen"]:
    print(k["id"], gebruikt[k["id"]], sorted({c["waarde"] for c in K["cellen"] if c["kolom"] == k["id"]}))
