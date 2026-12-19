"""Zet de resultaten van de skill oude-examens-studiegids (mappen ../recyclage en ../recyclage_thk) om naar de data van /analyse.

Gebruik (vanuit anatomie-trainer):  python -I scripts/oud-examen/bouw_analyse.py [--geneeskunde]
Zonder --geneeskunde blijven de geneeskundevakken precies zoals ze nu in src/data staan en wordt alleen tandheelkunde
opnieuw opgebouwd; met --geneeskunde wordt ook geneeskunde uit ../recyclage herbouwd.
Leest   per werkmap (../recyclage = geneeskunde, ../recyclage_thk = tandheelkunde) config.json, out/*.json (na export.py)
        en work/<vak>_*.json. Elk vak krijgt het veld "opleiding"; de pagina toont alleen de vakken van je eigen opleiding.
Schrijft src/data/oud-examen-analyse.json, oud-examen-niveaus.json en oud-examen-vragen.json.

De vakken in BEWAAR (eerste bachelor) blijven zoals ze nu op de site staan (met hun handmatig nagekeken
figuren en verwijzingen); alleen hun groep wordt ingevuld. Alle andere vakken uit config.json komen uit de skill.
Verwijzingen naar de lesstof worden herschreven tot "Samenvatting <vak>, hoofdstuk, paragraaf [sectie-id] (kennen)",
zodat de pagina er een link naar de leesmodus van dat vak van kan maken.
"""
import difflib
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
WERKMAPPEN = [(SITE.parent / "recyclage", "geneeskunde"), (SITE.parent / "recyclage_thk", "tandheelkunde")]
DATA = SITE / "src" / "data"
BEWAAR = ["anat", "bcmb", "celbio", "psycho"]
# vak -> [(bronnaam op de pagina, map met de samenvatting), ...]; de route staat in BRON_ROUTE van OudExamenAnalysePage.tsx.
# Een vak met meerdere samenvattingen (thk-wetfund) kiest per verwijzing de samenvatting waarvan het laatste woord in "bron" staat.
SAMENVATTING = {
    "biostat": [("Samenvatting Biostatistiek", "biostatistiek")],
    "adem": [("Samenvatting MFP ademhalingsstelsel", "adem")],
    "nefro": [("Samenvatting MFP nier en urinewegen", "nefro")],
    "bloed": [("Samenvatting MFP bloedsomloop", "bloedsomloop")],
    "epi": [("Samenvatting Epidemiologie", "epidemiologie")],
    "onco": [("Samenvatting Oncologie", "oncologie")],
    "thk-morfo": [("Samenvatting Morfologie der tanden", "morfologie")],
    "thk-ontleed": [("Samenvatting Ontleedkunde (tandheelkunde)", "ontleedkunde-thk")],
    "thk-prev": [("Samenvatting Preventieve mondzorg", "mondzorg")],
    "thk-biostat": [("Samenvatting Biostatistiek (tandheelkunde)", "thk-biostatistiek")],
    "thk-wetfund": [("Samenvatting Biologie (tandheelkunde)", "biologie-thk"), ("Samenvatting Chemie", "chemie"),
                    ("Samenvatting Biofysica", "biofysica")],
}


def samenvatting(vak, ref):
    """De samenvatting (bronnaam, map) waar een verwijzing naar wijst, of None."""
    lijst = SAMENVATTING.get(vak, [])
    if len(lijst) > 1:
        bron = (ref.get("bron", "") or "").lower()
        for naam, map_ in lijst:
            if naam.replace(" (tandheelkunde)", "").split()[-1].lower() in bron:
                return naam, map_
    return lijst[0] if lijst else None


def lees(p, standaard=None):
    p = Path(p)
    if not p.exists():
        if standaard is None:
            sys.exit(f"ontbreekt: {p}")
        return standaard
    return json.loads(p.read_text(encoding="utf8"))


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def secties(map_):
    d = lees(SITE / "src" / "vakken" / map_ / "inhoud" / "samenvatting.json")
    return [(h["id"], h["titel"], s["id"], s["titel"]) for h in d["hoofdstukken"] for s in h.get("secties", [])]


def sectie_id(ref, lijst):
    """Zoek de sectie die bij een verwijzing hoort: eerst een id tussen haken, anders de best passende titel."""
    m = re.search(r"\[([a-z0-9][a-z0-9-]*)\]", ref.get("paragraaf", "") or "")
    if m and any(s[2] == m.group(1) for s in lijst):
        return m.group(1)
    par = norm(re.sub(r"\[[^\]]*\]|\([^)]*\)", "", ref.get("paragraaf", "") or ""))
    hfd = ref.get("hoofdstuk", "") or ""
    hm = re.match(r"\s*H(\d+)", hfd)
    kandidaten = [s for s in lijst if hm and re.search(r"(\d+)$", s[0]) and re.search(r"(\d+)$", s[0]).group(1) == hm.group(1)] or lijst
    if not par:
        return None
    best, score = None, 0.0
    for s in kandidaten:
        t = norm(s[3])
        r = difflib.SequenceMatcher(None, par, t).ratio()
        if t and (t in par or par in t):
            r = max(r, 0.9)
        if r > score:
            best, score = s[2], r
    return best if score >= 0.6 else None


def theorie(vak, refs, cache):
    if not refs:
        return ""
    delen = []
    for r in refs:
        sv = samenvatting(vak, r)
        bron = sv[0] if sv else None
        lijst = cache.setdefault(sv[1], secties(sv[1])) if sv else []
        par = re.sub(r"\s*\[[^\]]*\]\s*$", "", r.get("paragraaf", "") or "").strip()
        sid = sectie_id(r, lijst) if lijst else None
        stukken = [bron or r.get("bron", ""), r.get("hoofdstuk", ""), par]
        stuk = ", ".join(x for x in stukken if x)
        if sid:
            stuk += f" [{sid}]"
        if r.get("kennen"):
            stuk += f" ({r['kennen']})"
        delen.append(stuk)
    return " ".join(delen)


def main():
    oud = lees(DATA / "oud-examen-analyse.json")
    oud_niv = lees(DATA / "oud-examen-niveaus.json")
    oud_vr = lees(DATA / "oud-examen-vragen.json")
    vakken, kern, examens, partims, matrix, concepten, niveaus, vragen = [], [], [], [], [], [], [], {}
    bronnen = {}
    cache = {}
    for REC, opleiding in WERKMAPPEN:
        if opleiding == "geneeskunde" and "--geneeskunde" not in sys.argv:
            behoud(oud, oud_niv, oud_vr, opleiding, vakken, kern, examens, partims, matrix, concepten, niveaus, vragen)
            bronnen[opleiding] = (oud.get("bronnen") or {}).get(opleiding) or oud["bron"]
            continue
        if not (REC / "config.json").exists() or not (REC / "out" / "kerncijfers.json").exists():
            print(f"OVERGESLAGEN {REC.name}: geen config.json of out/ (eerst export.py draaien)")
            continue
        cfg = lees(REC / "config.json")
        bronnen[opleiding] = cfg["bron"]
        out = {k: lees(REC / "out" / f"{k}.json") for k in ("kerncijfers", "examens", "partims", "matrix", "concepten")}
        verwerk(REC, opleiding, cfg, out, oud, oud_niv, oud_vr, cache,
                vakken, kern, examens, partims, matrix, concepten, niveaus, vragen)
    schrijf(bronnen, vakken, kern, examens, partims, matrix, concepten, niveaus, vragen)


def behoud(oud, oud_niv, oud_vr, opleiding, vakken, kern, examens, partims, matrix, concepten, niveaus, vragen):
    """Neem de vakken van deze opleiding ongewijzigd over uit de huidige data."""
    ids = [v["id"] for v in oud["vakken"] if v.get("opleiding", "geneeskunde") == opleiding]
    vakken += [{**v, "opleiding": opleiding} for v in oud["vakken"] if v["id"] in ids]
    for naam, lijst in (("kerncijfers", kern), ("examens", examens), ("partims", partims), ("matrix", matrix), ("concepten", concepten)):
        lijst += [x for x in oud[naam] if x["vak"] in ids]
    niveaus += [x for x in oud_niv if x["vak"] in ids]
    for i in ids:
        if i in oud_vr:
            vragen[i] = oud_vr[i]


def verwerk(REC, opleiding, cfg, out, oud, oud_niv, oud_vr, cache,
            vakken, kern, examens, partims, matrix, concepten, niveaus, vragen):
    for vak, vc in cfg["vakken"].items():
        bewaar = opleiding == "geneeskunde" and vak in BEWAAR
        if not bewaar and not any(x["vak"] == vak for x in out["kerncijfers"]):
            print(f"OVERGESLAGEN {vak}: geen kerncijfers in out/ (eerst compute.py en export.py draaien)")
            continue
        vakken.append({"id": vak, "naam": vc["naam"], "kort": vc["kort"], "groep": vc.get("groep", ""),
                       "opleiding": opleiding, "nota": vc.get("nota", ""), "weggelaten": vc.get("weggelaten", "")})
        if bewaar:
            for k in oud["kerncijfers"]:
                if k["vak"] == vak:
                    kern.append({**k, "groep": vc.get("groep", "")})
            examens += [x for x in oud["examens"] if x["vak"] == vak]
            partims += [x for x in oud["partims"] if x["vak"] == vak]
            matrix += [x for x in oud["matrix"] if x["vak"] == vak]
            concepten += [x for x in oud["concepten"] if x["vak"] == vak]
            niveaus += [x for x in oud_niv if x["vak"] == vak]
            if vak in oud_vr:
                vragen[vak] = oud_vr[vak]
            continue

        k = [x for x in out["kerncijfers"] if x["vak"] == vak]
        if not k:
            sys.exit(f"{vak}: geen kerncijfers in out/ (eerst compute.py en export.py draaien)")
        kern += k
        for naam, lijst in (("examens", examens), ("partims", partims), ("matrix", matrix), ("concepten", concepten)):
            lijst += [x for x in out[naam] if x["vak"] == vak]

        res = lees(REC / "work" / f"{vak}_result.json")
        les = lees(REC / "work" / f"{vak}_lesstof.json", {})
        kop = les.get("koppeling", {})
        nooit = {d["label"]: d.get("refs") for d in les.get("nooit_gevraagd", [])}
        labels = lees(REC / "work" / f"{vak}_concepts.json")
        qs = {q["id"]: q for q in lees(REC / "work" / f"{vak}_questions.json")}
        per_label = {}
        for qid, lab in labels.items():
            if qid in qs:
                per_label.setdefault(lab, []).append(qid)
        gebruikt = {}
        for c in res.get("niveaus", []):
            ids = sorted(per_label.get(c["concept"], []), key=lambda i: (qs[i]["jaar"], qs[i]["zit"], str(qs[i].get("n", "")).zfill(4)))
            refs = kop.get(c["concept"]) if c["niveau"] != "D" else nooit.get(c["concept"])
            rij = {"vak": vak, "niveau": c["niveau"], "partim": c["partim"],
                   "concept": c["concept"].split(": ", 1)[-1], "jaren": len(c["jaren"]),
                   "jaren_lijst": ", ".join(f"{j[2:4]}-{j[7:9]}" for j in c["jaren"]), "laatst": c["laatst"],
                   "vragen": "; ".join(c["vragen"][-6:]) + (f" (+{len(c['vragen']) - 6})" if len(c["vragen"]) > 6 else ""),
                   "n_vragen": len(c["vragen"]), "letterlijk": c["letterlijk"],
                   "theorie": theorie(vak, refs, cache), "status": c["status"]}
            if ids:
                rij["q"] = ids
                for i in ids:
                    q = qs[i]
                    v = {"e": q["examen"], "n": q.get("n", 0), "v": q.get("vraag", "")}
                    if q.get("opties"):
                        v["o"] = q["opties"]
                    if q.get("antwoord"):
                        v["a"] = q["antwoord"]
                    gebruikt[i] = v
            niveaus.append(rij)
        vragen[vak] = gebruikt


def schrijf(bronnen, vakken, kern, examens, partims, matrix, concepten, niveaus, vragen):
    analyse = {"titel": "Oud examen analyse", "bron": bronnen.get("geneeskunde", ""), "bronnen": bronnen, "vakken": vakken, "kerncijfers": kern,
               "examens": examens, "partims": partims, "matrix": matrix, "concepten": concepten}
    (DATA / "oud-examen-analyse.json").write_text(json.dumps(analyse, ensure_ascii=False, indent=1), encoding="utf8")
    (DATA / "oud-examen-niveaus.json").write_text(json.dumps(niveaus, ensure_ascii=False), encoding="utf8")
    (DATA / "oud-examen-vragen.json").write_text(json.dumps(vragen, ensure_ascii=False), encoding="utf8")
    for k in kern:
        n_links = sum(1 for r in niveaus if r["vak"] == k["vak"] and "[" in r.get("theorie", ""))
        print(f"{k['groep']:4} {k['vak']:8} {k['gem5_totaal_pct']:>3}% ({k['gem5_lett_pct']}% lett) "
              f"A={k['n_A']} B={k['n_B']} C={k['n_C']} D={k['n_D']} vragen={len(vragen.get(k['vak'], {}))} links={n_links}")


if __name__ == "__main__":
    main()
