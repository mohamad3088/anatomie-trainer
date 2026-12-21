"""Gedeeld met bouw_archief.py. Bouwt per archiefvak de clusters (zelfde vraag over examens heen) en de taakbestanden voor de uitleg-agents.
Gebruik: python -I -X utf8 clusters.py   (vanuit eender waar)"""
import json, re, pathlib, collections
# werkmap met taken/ en uitleg/ (buiten de site): ../archief_werk naast de site
G = pathlib.Path(__file__).resolve().parents[3]
W = G/"archief_werk"
GEN, THK = G/"recyclage", G/"recyclage_thk"
# archief-id -> (opleiding, werkmap, analysevak, partims of None, naam)
VAKKEN = {
  "anatomie": ("geneeskunde", GEN, "anat", ["Anatomie"], "Anatomie I"),
  "histologie": ("geneeskunde", GEN, "anat", ["Histologie"], "Histologie"),
  "biochemie": ("geneeskunde", GEN, "bcmb", ["Biochemie", "Moleculaire biologie"], "Biochemie en moleculaire biologie"),
  "celbiologie": ("geneeskunde", GEN, "celbio", None, "Celbiologie"),
  "psychologie": ("geneeskunde", GEN, "psycho", None, "Psychologie voor artsen"),
  "biostatistiek": ("geneeskunde", GEN, "biostat", None, "Biostatistiek"),
  "nefro": ("geneeskunde", GEN, "nefro", None, "MFP nier en urinewegen"),
  "zorgtraject": ("geneeskunde", GEN, "anes", None, "Inleiding anesthesiologie, heelkunde en intensieve zorg"),
  "zlhart": ("geneeskunde", GEN, "zlhart", None, "Ziekteleer bloedvaten en hart"),
  "morfologie": ("tandheelkunde", THK, "thk-morfo", None, "Morfologie der tanden"),
  "chemie": ("tandheelkunde", THK, "thk-wetfund", ["Chemie"], "Chemie"),
  "biofysica": ("tandheelkunde", THK, "thk-wetfund", ["Biofysica"], "Biofysica"),
}
for v in "weefsel biochem cario embryo topo micro celfys drb kaak fysio heelk immuno metab neuro weefselmond radio endo farma irb izl mondz ortho paro patfys pato prothese".split():
    VAKKEN[f"thk-{v}"] = ("tandheelkunde", THK, f"thk-{v}", None, None)

def laad(p, std):
    try: return json.loads(p.read_text(encoding="utf8"))
    except FileNotFoundError: return std

def opties(s):
    s = (s or "").strip()
    if not s: return []
    delen = [d.strip() for d in s.split(" | ")] if " | " in s else [d.strip() for d in re.split(r"\n+", s) if d.strip()]
    return [re.sub(r"^[A-Ha-h][:.)]\s+", "", d) for d in delen]

def nieuw(x):
    return not x.get("oud") and "oud curriculum" not in (x.get("partim_raw") or "").lower()

def bouw(aid):
    opl, wm, vak, partims, naam = VAKKEN[aid]
    qs = [x for x in laad(wm/"work"/f"{vak}_questions.json", []) if nieuw(x) and (not partims or x["partim"] in partims)]
    ids = {x["id"] for x in qs}
    ouder = {i: i for i in ids}
    def vind(i):
        while ouder[i] != i: ouder[i] = ouder[ouder[i]]; i = ouder[i]
        return i
    for p in laad(wm/"work"/f"{vak}_letterlijk.json", []):
        if p.get("oordeel") == "letterlijk" and p["id"] in ids and p["ouder"] in ids:
            ouder[vind(p["id"])] = vind(p["ouder"])
    conc = laad(wm/"work"/f"{vak}_concepts.json", {})
    niveau = {n["concept"]: n["niveau"] for n in laad(wm/"work"/f"{vak}_result.json", {}).get("niveaus", [])}
    groep = collections.defaultdict(list)
    for x in qs: groep[vind(x["id"])].append(x)
    # hoe vaak het onderwerp (concept) op verschillende examens kwam
    cex = collections.defaultdict(set)
    for x in qs:
        if conc.get(x["id"]): cex[conc[x["id"]]].add(x["examen"])
    uit = []
    for leden in groep.values():
        leden.sort(key=lambda x: (x["jaar"], x["zit"], str(x["n"])), reverse=True)
        c = next((conc[x["id"]] for x in leden if conc.get(x["id"])), "")
        uit.append({
            "id": leden[-1]["id"], "type": leden[0]["type"], "partim": leden[0]["partim"], "onderwerp": leden[0].get("onderwerp", ""),
            "concept": c, "niveau": niveau.get(c, ""), "keer": len({x["examen"] for x in leden}), "conceptKeer": len(cex.get(c, ())) or 1,
            "laatst": leden[0]["jaar"],
            "versies": [{"bron": f'{x["examen"]}{" · " + x["partim_raw"] if x.get("partim_raw") and not x["partim_raw"].lower().startswith("reconstructie") else ""}, vr. {x["n"]}'.strip(),
                         "vraag": x["vraag"], "opties": opties(x.get("opties")), "antwoord": (x.get("antwoord") or "").strip(),
                         "onvolledig": bool(x.get("onvolledig")), "nota": (x.get("nota") or "").strip()} for x in leden],
        })
    uit.sort(key=lambda c: (-c["keer"], -c["conceptKeer"], c["id"]))
    return {"vak": aid, "opleiding": opl, "analysevak": vak, "naam": naam, "clusters": uit}

if __name__ == "__main__":
    (W/"clusters").mkdir(exist_ok=True); (W/"taken").mkdir(exist_ok=True); (W/"uitleg").mkdir(exist_ok=True)
    tot = 0; taken = []
    for aid in VAKKEN:
        d = bouw(aid)
        (W/"clusters"/f"{aid}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf8")
        n = len(d["clusters"]); tot += n
        # taken van max ~110 clusters
        stuk = max(1, -(-n // 110)); grootte = -(-n // stuk)
        for i in range(stuk):
            deel = d["clusters"][i*grootte:(i+1)*grootte]
            naam = f"{aid}_{i+1}"
            (W/"taken"/f"{naam}.json").write_text(json.dumps({"vak": aid, "naam": d["naam"], "opleiding": d["opleiding"], "clusters": [
                {"id": c["id"], "type": c["type"], "partim": c["partim"], "onderwerp": c["onderwerp"], "versies": [{k: v[k] for k in ("bron", "vraag", "opties", "antwoord", "nota") if v[k]} for v in c["versies"]]} for c in deel]}, ensure_ascii=False, indent=1), encoding="utf8")
            taken.append((naam, len(deel)))
        print(aid, n, "clusters,", sum(len(c["versies"]) for c in d["clusters"]), "vragen,", sum(c["keer"] > 1 for c in d["clusters"]), "klassiekers")
    print("totaal", tot, "taken", len(taken))
    (W/"taken.json").write_text(json.dumps(taken), encoding="utf8")
